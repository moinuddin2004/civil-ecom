import {
  IN_APP_NOTIFICATION_EVENTS,
  type InAppNotificationEvent,
} from '@aricon/shared';
import { describe, expect, it } from 'vitest';
import { buildInAppContent } from './in-app-content.js';
import type { NotificationPayloads } from './notification-events.js';
import { ROUTING } from './notification-routing.js';

const customer = {
  userId: 'customer',
  to: 'buyer@example.com',
  name: 'Buyer',
  orderNumber: 'ARC-2026-000001',
  orderUrl: 'https://example.com/account/orders/ARC-2026-000001',
};
const staff = {
  orderId: 'order-id',
  to: [],
  orderNumber: customer.orderNumber,
  adminUrl: 'https://example.com/admin/orders/order-id',
};
const payloads: Pick<NotificationPayloads, InAppNotificationEvent> = {
  'order.placed': {
    ...customer,
    items: [],
    subtotal: 1000,
    deliveryFee: 200,
    total: 1200,
    paymentMethod: 'COD',
    bankTransfer: null,
  },
  'order.confirmed': customer,
  'order.dispatched': { ...customer, riderName: 'Ali', riderPhone: '' },
  'order.delivered': { ...customer, invoiceUrl: customer.orderUrl },
  'order.cancelled': {
    ...customer,
    reason: 'Customer requested cancellation.',
  },
  'order.payment_received': customer,
  'order.payment_rejected': {
    ...customer,
    reason: 'The amount differs.',
    uploadUrl: customer.orderUrl,
  },
  'order.placed.staff': {
    ...staff,
    customerName: 'Buyer',
    customerPhone: '',
    areaName: 'Clifton',
    total: 1200,
    paymentMethod: 'COD',
  },
  'order.receipt_uploaded.staff': staff,
  'rfp.inquiry': {
    rfpId: 'inquiry-id',
    to: '',
    replyTo: 'buyer@example.com',
    company: 'Builders',
    contactPerson: 'Buyer',
    email: 'buyer@example.com',
    phone: '03001234567',
    location: null,
    service: 'Design',
    brief: 'A new four-storey commercial building.',
  },
};

describe('in-app event content and routing', () => {
  const expected: Record<InAppNotificationEvent, [string, string, string]> = {
    'order.placed': [
      'Order ARC-2026-000001 placed',
      'We received your order for Rs 1,200.',
      '/account/orders/ARC-2026-000001',
    ],
    'order.confirmed': [
      'Order ARC-2026-000001 confirmed',
      'We’re getting your order ready.',
      '/account/orders/ARC-2026-000001',
    ],
    'order.dispatched': [
      'Order ARC-2026-000001 is on the way',
      'Your rider is Ali.',
      '/account/orders/ARC-2026-000001',
    ],
    'order.delivered': [
      'Order ARC-2026-000001 delivered',
      'You can view your invoice from the order page.',
      '/account/orders/ARC-2026-000001',
    ],
    'order.cancelled': [
      'Order ARC-2026-000001 cancelled',
      'Customer requested cancellation.',
      '/account/orders/ARC-2026-000001',
    ],
    'order.payment_received': [
      'Payment received for ARC-2026-000001',
      'We verified your payment.',
      '/account/orders/ARC-2026-000001',
    ],
    'order.payment_rejected': [
      'Payment rejected for ARC-2026-000001',
      'Upload another receipt from the order page. The amount differs.',
      '/account/orders/ARC-2026-000001',
    ],
    'order.placed.staff': [
      'New order ARC-2026-000001',
      'Buyer · Clifton · Rs 1,200 · Cash on delivery',
      '/admin/orders/order-id',
    ],
    'order.receipt_uploaded.staff': [
      'Receipt uploaded for ARC-2026-000001',
      'A payment receipt is waiting for review.',
      '/admin/orders/order-id',
    ],
    'rfp.inquiry': [
      'New inquiry from Builders',
      'buyer@example.com · 03001234567 · Buyer · Design · A new four-storey commercial building.',
      '/admin',
    ],
  };

  it.each(IN_APP_NOTIFICATION_EVENTS)(
    '%s has plain text content and a relative link',
    (event) => {
      const { title, body, link } = buildInAppContent(event, payloads[event]);
      expect([title, body, link]).toEqual(expected[event]);
      expect(title + body).not.toMatch(/<[^>]*>/);
    },
  );

  it('truncates long content and preserves RFP contact details', () => {
    const email =
      'a'.repeat(64) +
      '@' +
      ['a'.repeat(63), 'b'.repeat(63), 'c'.repeat(57), 'com'].join('.');
    const rfp = buildInAppContent('rfp.inquiry', {
      ...payloads['rfp.inquiry'],
      email,
      company: '😀'.repeat(70),
      brief: 'x'.repeat(400),
    });
    expect(rfp.title.length).toBeLessThanOrEqual(120);
    expect(rfp.title).toMatch(/…$/);
    expect(rfp.body.length).toBeLessThanOrEqual(300);
    expect(rfp.body).toContain(email);
    expect(rfp.body).toContain('03001234567');
    expect(
      buildInAppContent('order.cancelled', {
        ...payloads['order.cancelled'],
        reason: 'x'.repeat(400),
      }).body,
    ).toBe('x'.repeat(299) + '…');
  });

  it('routes every event and keeps auth email-only', () => {
    const authEvents = [
      'user.welcome',
      'auth.verify_email',
      'auth.password_reset',
    ] as const;
    expect(Object.keys(ROUTING).sort()).toEqual(
      [...IN_APP_NOTIFICATION_EVENTS, ...authEvents].sort(),
    );
    for (const event of authEvents)
      expect(ROUTING[event]).toEqual({ email: 'always' });
    expect(ROUTING['order.placed.staff']).toEqual({
      email: 'staff-optional',
      inApp: { audience: 'staff', permission: 'orders.view' },
    });
    expect(ROUTING['order.receipt_uploaded.staff']).toEqual({
      email: 'staff-optional',
      inApp: { audience: 'staff', permission: 'orders.verify_payment' },
    });
    expect(ROUTING['rfp.inquiry']).toEqual({
      email: 'staff-optional',
      inApp: { audience: 'staff', adminOnly: true },
    });
    for (const event of IN_APP_NOTIFICATION_EVENTS.filter(
      (event) => !event.endsWith('.staff') && event !== 'rfp.inquiry',
    )) {
      expect(ROUTING[event]).toEqual({
        email: 'always',
        inApp: { audience: 'customer' },
      });
    }
  });
});
