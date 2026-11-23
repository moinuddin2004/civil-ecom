import {
  formatPKR,
  PAYMENT_METHOD_LABELS,
  type InAppNotificationEvent,
} from '@aricon/shared';
import {
  NOTIFICATION_BODY_MAX,
  NOTIFICATION_TITLE_MAX,
  type Notification,
} from '../../models/notification.model.js';
import type { NotificationPayloads } from './notification-events.js';

type Content = Pick<
  Notification,
  'title' | 'body' | 'link' | 'entityType' | 'entityId'
>;

function truncate(value: string, max: number): string {
  if (value.length <= max) return value;
  // Do not split an emoji or other surrogate pair.
  return (
    value
      .slice(0, max - 1)
      .replace(/[\uD800-\uDBFF]$/, '')
      .trimEnd() + '…'
  );
}

function customerOrder(
  orderNumber: string,
  title: string,
  body: string,
): Content {
  return {
    title,
    body,
    link: `/account/orders/${encodeURIComponent(orderNumber)}`,
    entityType: 'order',
    entityId: orderNumber,
  };
}

const contentByEvent: {
  [E in InAppNotificationEvent]: (payload: NotificationPayloads[E]) => Content;
} = {
  'order.placed': ({ orderNumber, total }) =>
    customerOrder(
      orderNumber,
      `Order ${orderNumber} placed`,
      `We received your order for ${formatPKR(total)}.`,
    ),
  'order.confirmed': ({ orderNumber }) =>
    customerOrder(
      orderNumber,
      `Order ${orderNumber} confirmed`,
      'We’re getting your order ready.',
    ),
  'order.dispatched': ({ orderNumber, riderName }) =>
    customerOrder(
      orderNumber,
      `Order ${orderNumber} is on the way`,
      riderName
        ? `Your rider is ${riderName}.`
        : 'Your order is out for delivery.',
    ),
  'order.delivered': ({ orderNumber }) =>
    customerOrder(
      orderNumber,
      `Order ${orderNumber} delivered`,
      'You can view your invoice from the order page.',
    ),
  'order.cancelled': ({ orderNumber, reason }) =>
    customerOrder(
      orderNumber,
      `Order ${orderNumber} cancelled`,
      reason || 'Your order has been cancelled.',
    ),
  'order.payment_received': ({ orderNumber }) =>
    customerOrder(
      orderNumber,
      `Payment received for ${orderNumber}`,
      'We verified your payment.',
    ),
  'order.payment_rejected': ({ orderNumber, reason }) =>
    customerOrder(
      orderNumber,
      `Payment rejected for ${orderNumber}`,
      `Upload another receipt from the order page. ${reason}`.trim(),
    ),
  'order.placed.staff': ({
    orderId,
    orderNumber,
    customerName,
    areaName,
    total,
    paymentMethod,
  }) => ({
    title: `New order ${orderNumber}`,
    body: `${customerName} · ${areaName} · ${formatPKR(total)} · ${PAYMENT_METHOD_LABELS[paymentMethod]}`,
    link: `/admin/orders/${encodeURIComponent(orderId)}`,
    entityType: 'order',
    entityId: orderId,
  }),
  'order.receipt_uploaded.staff': ({ orderId, orderNumber }) => ({
    title: `Receipt uploaded for ${orderNumber}`,
    body: 'A payment receipt is waiting for review.',
    link: `/admin/orders/${encodeURIComponent(orderId)}`,
    entityType: 'order',
    entityId: orderId,
  }),
  'rfp.inquiry': ({
    rfpId,
    company,
    contactPerson,
    email,
    phone,
    service,
    brief,
  }) => ({
    title: `New inquiry from ${company}`,
    body: [
      email,
      phone,
      truncate(contactPerson, 40),
      truncate(service, 40),
      truncate(brief, 120),
    ]
      .filter(Boolean)
      .join(' · '),
    link: '/admin',
    entityType: 'rfp',
    entityId: rfpId,
  }),
};

export function buildInAppContent<E extends InAppNotificationEvent>(
  event: E,
  payload: NotificationPayloads[E],
): Content {
  const content = contentByEvent[event](payload);
  return {
    ...content,
    title: truncate(content.title, NOTIFICATION_TITLE_MAX),
    body: truncate(content.body, NOTIFICATION_BODY_MAX),
  };
}
