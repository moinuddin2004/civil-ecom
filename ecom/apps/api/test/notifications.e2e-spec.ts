import { PERMISSION_KEYS, type NotificationDTO } from '@aricon/shared';
import { Types, type Model } from 'mongoose';
import request from 'supertest';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { Notification } from '../src/models/notification.model.js';
import { Rider } from '../src/models/rider.model.js';
import { Settings, SETTINGS_ID } from '../src/models/settings.model.js';
import { User } from '../src/models/user.model.js';
import { AuthUserCache } from '../src/modules/auth/auth-user-cache.service.js';
import { JobsService } from '../src/modules/jobs/jobs.service.js';
import { NotificationsService } from '../src/modules/notifications/notifications.service.js';
import { createStaff, ORIGIN } from './utils/auth.js';
import {
  createArea,
  createCatalogBasics,
  createProduct,
  customerAgent,
  modelOf,
  placeOrder,
  staffAgent,
  type Agent,
  type CreatedProduct,
} from './utils/fixtures.js';
import { createTestApp, type TestApp } from './utils/test-app.js';

const CUSTOMER = '/api/notifications';
const STAFF = '/api/admin/notifications';
const COMPANY_SITE = 'https://aricon.com.pk';
const PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n',
  'latin1',
);

describe('In-app notifications', () => {
  let testApp: TestApp;
  let rows: Model<Notification>;
  let settings: Model<Settings>;
  let users: Model<User>;
  let areaId: string;
  let product: CreatedProduct;
  let admin: Awaited<ReturnType<typeof staffAgent>>;
  let anotherAdmin: Awaited<ReturnType<typeof staffAgent>>;
  let viewer: Awaited<ReturnType<typeof staffAgent>>;
  let verifier: Awaited<ReturnType<typeof staffAgent>>;
  let noPermissions: Awaited<ReturnType<typeof staffAgent>>;
  let blockedId: string;
  let deletedId: string;

  beforeAll(async () => {
    testApp = await createTestApp({ env: { RFP_CORS_ORIGINS: COMPANY_SITE } });
    rows = modelOf<Notification>(testApp.app, Notification.name);
    settings = modelOf<Settings>(testApp.app, Settings.name);
    users = modelOf<User>(testApp.app, User.name);
    await rows.init();
    const basics = await createCatalogBasics(testApp.app);
    product = await createProduct(testApp.app, basics, {
      variants: [{ price: 1000, stock: 100 }],
    });
    areaId = await createArea(testApp.app);
    admin = await staffAgent(testApp.app, { role: 'ADMIN' });
    anotherAdmin = await staffAgent(testApp.app, { role: 'ADMIN' });
    viewer = await staffAgent(testApp.app, { permissions: ['orders.view'] });
    verifier = await staffAgent(testApp.app, {
      permissions: ['orders.verify_payment'],
    });
    noPermissions = await staffAgent(testApp.app);
    blockedId = (await createStaff(testApp.app, { role: 'ADMIN' })).id;
    deletedId = (
      await createStaff(testApp.app, {
        permissions: ['orders.view', 'orders.verify_payment'],
      })
    ).id;
    await users.updateOne({ _id: blockedId }, { $set: { status: 'blocked' } });
    await users.updateOne(
      { _id: deletedId },
      { $set: { deletedAt: new Date() } },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });
  afterAll(async () => {
    await testApp?.close();
  });

  const place = (paymentMethod?: 'BANK_TRANSFER') =>
    placeOrder(testApp.app, {
      areaId,
      lines: [{ product, qty: 1 }],
      paymentMethod,
    });
  const getList = async (
    agent: Agent,
    path: string,
  ): Promise<NotificationDTO[]> =>
    (await agent.get(path).expect(200).expect('Cache-Control', 'no-store')).body
      .data;
  const post = (agent: Agent, path: string, body: object = {}) =>
    agent.post(path).set('Origin', ORIGIN).send(body);
  const recipients = async (event: Notification['event'], entityId: string) =>
    (await rows.find({ event, entityId }).lean())
      .map((row) => String(row.recipientId))
      .sort();

  it('fans out a new order with no configured staff email addresses', async () => {
    const { agent, userId, order } = await place();
    expect(await recipients('order.placed', order.orderNumber)).toEqual([
      userId,
    ]);
    expect(await recipients('order.placed.staff', order.id)).toEqual(
      [admin.id, anotherAdmin.id, viewer.id].sort(),
    );
    expect(await getList(agent, CUSTOMER)).toEqual([
      expect.objectContaining({
        event: 'order.placed',
        link: `/account/orders/${order.orderNumber}`,
        read: false,
      }),
    ]);
    expect(await getList(viewer.agent, STAFF)).toEqual([
      expect.objectContaining({
        event: 'order.placed.staff',
        link: `/admin/orders/${order.id}`,
      }),
    ]);
    expect(await getList(noPermissions.agent, STAFF)).toEqual([]);
    expect(await rows.countDocuments({ recipientId: blockedId })).toBe(0);
    expect(await rows.countDocuments({ recipientId: deletedId })).toBe(0);
  });

  it('alerts receipt verifiers and sends the customer both review outcomes', async () => {
    const { agent, order } = await place('BANK_TRANSFER');
    const orderPath = `/api/orders/${order.orderNumber}`;
    const adminPath = `/api/admin/orders/${order.id}`;
    const upload = () =>
      agent
        .post(`${orderPath}/receipts`)
        .set('Origin', ORIGIN)
        .attach('file', PDF, {
          filename: 'receipt.pdf',
          contentType: 'application/pdf',
        })
        .expect(201);
    const first = (await upload()).body.data.receipts[0].id;
    expect(await recipients('order.receipt_uploaded.staff', order.id)).toEqual(
      [admin.id, anotherAdmin.id, verifier.id].sort(),
    );
    await post(admin.agent, `${adminPath}/receipts/${first}/reject`, {
      reason: 'The amount does not match.',
    }).expect(200);
    const second = (await upload()).body.data.receipts.find(
      (receipt: { status: string }) => receipt.status === 'pending',
    ).id;
    // A second upload is a new event: verifiers must be alerted again.
    expect(
      await rows.countDocuments({
        event: 'order.receipt_uploaded.staff',
        entityId: order.id,
        recipientId: verifier.id,
      }),
    ).toBe(2);
    await post(admin.agent, `${adminPath}/receipts/${second}/approve`).expect(
      200,
    );
    expect(await getList(agent, CUSTOMER)).toEqual(
      expect.arrayContaining(
        ['order.payment_rejected', 'order.payment_received'].map((event) =>
          expect.objectContaining({
            event,
            link: `/account/orders/${order.orderNumber}`,
          }),
        ),
      ),
    );
  });

  it('delivers RFP alerts to admins only and hides an admin-only row from staff on every read operation', async () => {
    const server = testApp.app.getHttpServer() as Parameters<typeof request>[0];
    await request(server)
      .post('/api/public/rfp')
      .set('Origin', COMPANY_SITE)
      .send({
        company: 'Builders',
        contactPerson: 'Ahmed Raza',
        email: 'buyer@example.com',
        phone: '03001234567',
        service: 'Structural design',
        brief: 'Please quote for this commercial building.',
      })
      .expect(204);
    const alerts = await rows.find({ event: 'rfp.inquiry' }).lean();
    expect(alerts.map((alert) => String(alert.recipientId)).sort()).toEqual(
      [admin.id, anotherAdmin.id].sort(),
    );
    expect(await getList(admin.agent, STAFF)).toContainEqual(
      expect.objectContaining({
        event: 'rfp.inquiry',
        link: '/admin',
        body: expect.stringContaining('buyer@example.com'),
      }),
    );

    const allPermissions = await staffAgent(testApp.app, {
      permissions: [...PERMISSION_KEYS],
    });
    const { _id, ...alert } = alerts[0]!;
    const copied = await rows.create({
      ...alert,
      recipientId: allPermissions.id,
    });
    expect(copied._id).not.toEqual(_id);
    expect(await getList(allPermissions.agent, STAFF)).toEqual([]);
    expect(
      (await allPermissions.agent.get(`${STAFF}/unread-count`).expect(200)).body
        .data.count,
    ).toBe(0);
    await post(allPermissions.agent, `${STAFF}/${copied.id}/read`).expect(404);
    await post(allPermissions.agent, `${STAFF}/read-all`).expect(200);
    expect((await rows.findById(copied._id).lean())?.readAt).toBeUndefined();
  });

  it('alerts the customer on status changes and on self-cancellation', async () => {
    const { agent, order } = await place();
    const orderPath = `/api/admin/orders/${order.id}`;
    await post(admin.agent, `${orderPath}/status`, { to: 'CONFIRMED' }).expect(
      200,
    );
    const rider = await modelOf<Rider>(testApp.app, Rider.name).create({
      name: 'Imran Ali',
      phone: '+923121234567',
    });
    await post(admin.agent, `${orderPath}/rider`, {
      riderId: String(rider._id),
    }).expect(200);
    await post(admin.agent, `${orderPath}/status`, { to: 'DISPATCHED' }).expect(
      200,
    );
    await post(admin.agent, `${orderPath}/status`, { to: 'DELIVERED' }).expect(
      200,
    );
    expect(await getList(agent, CUSTOMER)).toEqual(
      ['delivered', 'dispatched', 'confirmed', 'placed'].map((status) =>
        expect.objectContaining({
          event: `order.${status}`,
          link: `/account/orders/${order.orderNumber}`,
        }),
      ),
    );
    const staffCancel = await place();
    await post(
      admin.agent,
      `/api/admin/orders/${staffCancel.order.id}/status`,
      { to: 'CANCELLED', reason: 'Customer called.' },
    ).expect(200);
    const selfCancel = await place();
    await post(
      selfCancel.agent,
      `/api/orders/${selfCancel.order.orderNumber}/cancel`,
      { reason: 'No longer needed.' },
    ).expect(200);
    for (const cancelled of [staffCancel, selfCancel]) {
      expect((await getList(cancelled.agent, CUSTOMER))[0]).toMatchObject({
        event: 'order.cancelled',
        link: `/account/orders/${cancelled.order.orderNumber}`,
      });
    }
  });

  it('keeps recipients and customer/staff sessions separate', async () => {
    const { agent } = await place();
    const other = await customerAgent(testApp.app);
    const [own] = await getList(agent, CUSTOMER);
    expect(await getList(other.agent, CUSTOMER)).toEqual([]);
    const res = await post(other.agent, `${CUSTOMER}/${own!.id}/read`).expect(
      404,
    );
    expect(res.body.error.message).toBe("We couldn't find that notification.");
    await post(agent, `${CUSTOMER}/invalid/read`).expect(404);
    await agent.get(STAFF).expect(401);
    await admin.agent.get(CUSTOMER).expect(401);
    const temporary = await staffAgent(testApp.app, {
      mustChangePassword: true,
    });
    await temporary.agent.get(STAFF).expect(403);
  });

  it('hides old staff alerts when their permission is revoked', async () => {
    const user = await staffAgent(testApp.app, {
      permissions: ['orders.view'],
    });
    await place();
    const [visible] = await getList(user.agent, STAFF);
    expect(visible?.event).toBe('order.placed.staff');
    await users.updateOne({ _id: user.id }, { $set: { permissions: [] } });
    testApp.app.get(AuthUserCache).invalidate(user.id);
    expect(await getList(user.agent, STAFF)).toEqual([]);
    expect(
      (await user.agent.get(`${STAFF}/unread-count`).expect(200)).body.data,
    ).toEqual({ count: 0, capped: false });
    await post(user.agent, `${STAFF}/${visible!.id}/read`).expect(404);
    await post(user.agent, `${STAFF}/read-all`).expect(200);
    expect((await rows.findById(visible!.id).lean())?.readAt).toBeUndefined();
  });

  it('paginates, caps the unread count, and marks only this recipient and audience', async () => {
    const { agent, userId } = await customerAgent(testApp.app);
    const other = await customerAgent(testApp.app);
    const seed = (
      recipientId: string,
      audience: Notification['audience'],
      i: number,
    ) => ({
      recipientId,
      audience,
      event: 'order.placed',
      entityType: 'order',
      entityId: String(i),
      dedupeKey: `seed:${audience}:${i}`,
      title: `Order ${i}`,
      body: 'Order placed.',
      link: '/account/orders',
      createdAt: new Date(Date.now() - (100 - i) * 1000),
    });
    await rows.insertMany([
      ...Array.from({ length: 101 }, (_, index) =>
        seed(userId, 'customer', index),
      ),
      seed(userId, 'staff', 1),
      seed(other.userId, 'customer', 1),
    ]);
    const count = () =>
      agent
        .get(`${CUSTOMER}/unread-count`)
        .expect(200)
        .expect('Cache-Control', 'no-store');
    expect((await count()).body.data).toEqual({ count: 99, capped: true });
    const page = await agent.get(`${CUSTOMER}?page=2&pageSize=10`).expect(200);
    expect(page.body.meta).toEqual({ page: 2, pageSize: 10, total: 101 });
    expect(page.body.data[0].title).toBe('Order 90');
    await agent.get(`${CUSTOMER}?pageSize=101`).expect(400);
    await agent.get(`${CUSTOMER}?unreadOnly=invalid`).expect(400);

    const firstPage = await getList(
      agent,
      `${CUSTOMER}?pageSize=2&unreadOnly=true`,
    );
    for (const item of firstPage) {
      await post(agent, `${CUSTOMER}/${item.id}/read`).expect(200);
      const { readAt } = (await rows.findById(item.id).lean())!;
      await post(agent, `${CUSTOMER}/${item.id}/read`).expect(200);
      expect((await rows.findById(item.id).lean())?.readAt).toEqual(readAt);
    }
    expect((await count()).body.data).toEqual({ count: 99, capped: false });
    expect((await getList(agent, `${CUSTOMER}?unreadOnly=1`))[0]?.title).toBe(
      'Order 98',
    );
    await post(agent, `${CUSTOMER}/read-all`).expect(200);
    expect((await count()).body.data).toEqual({ count: 0, capped: false });
    expect(await getList(agent, `${CUSTOMER}?unreadOnly=true`)).toEqual([]);
    expect(
      await rows.countDocuments({
        recipientId: userId,
        audience: 'staff',
        readAt: null,
      }),
    ).toBe(1);
    expect((await getList(other.agent, CUSTOMER))[0]?.read).toBe(false);
  });

  it('deduplicates simultaneous deliveries per recipient', async () => {
    const { userId, email } = await customerAgent(testApp.app);
    const orderNumber = 'ARC-2026-900000';
    const notify = testApp.app.get(NotificationsService);
    const payload = {
      userId,
      to: email,
      name: 'Buyer',
      orderNumber,
      orderUrl: `https://example.com/account/orders/${orderNumber}`,
    };
    await Promise.all([
      notify.notify('order.confirmed', payload),
      notify.notify('order.confirmed', payload),
    ]);
    expect(await recipients('order.confirmed', orderNumber)).toEqual([userId]);
  });

  it('isolates delivery failures and still completes the order request', async () => {
    const insert = vi
      .spyOn(rows, 'insertMany')
      .mockRejectedValue(new Error('inbox unavailable'));
    const enqueue = vi.spyOn(testApp.app.get(JobsService), 'enqueue');
    const { order } = await place();
    expect(enqueue).toHaveBeenCalledWith(
      'send-email',
      expect.objectContaining({ event: 'order.placed' }),
    );
    expect(await recipients('order.placed', order.orderNumber)).toEqual([]);
    insert.mockRestore();

    enqueue.mockRejectedValue(new Error('email unavailable'));
    const next = await place();
    expect(await recipients('order.placed', next.order.orderNumber)).toEqual([
      next.userId,
    ]);
    expect(await recipients('order.placed.staff', next.order.id)).toContain(
      admin.id,
    );
  });

  it('queues optional staff email only when enabled and addressed', async () => {
    const enqueue = vi.spyOn(testApp.app.get(JobsService), 'enqueue');
    const notify = testApp.app.get(NotificationsService);
    const payload = {
      orderId: new Types.ObjectId().toHexString(),
      to: ['orders@example.com'],
      orderNumber: 'ARC-2026-900001',
      customerName: 'Buyer',
      customerPhone: '',
      areaName: 'Clifton',
      total: 1200,
      paymentMethod: 'COD' as const,
      adminUrl: 'https://example.com/admin/orders/id',
    };
    await settings.updateOne(
      { _id: SETTINGS_ID },
      { $set: { staffEmailAlerts: false } },
      { upsert: true },
    );
    await notify.notify('order.placed.staff', payload);
    expect(enqueue).not.toHaveBeenCalled();
    expect(await recipients('order.placed.staff', payload.orderId)).toContain(
      admin.id,
    );
    await settings.updateOne(
      { _id: SETTINGS_ID },
      { $set: { staffEmailAlerts: true } },
    );
    await notify.notify('order.placed.staff', { ...payload, to: [] });
    expect(enqueue).not.toHaveBeenCalled();
    await notify.notify('order.placed.staff', payload);
    expect(enqueue).toHaveBeenCalledExactlyOnceWith('send-email', {
      event: 'order.placed.staff',
      payload,
    });
  });
});
