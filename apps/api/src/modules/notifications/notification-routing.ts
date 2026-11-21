import type { Permission } from '@aricon/shared';
import type { NotificationAudience } from '../../models/notification.model.js';
import type { NotificationEvent } from './notification-events.js';

interface Route {
  email: 'always' | 'staff-optional' | 'never';
  inApp?: {
    audience: NotificationAudience;
    permission?: Permission;
    adminOnly?: boolean;
  };
}

const CUSTOMER_ORDER: Route = {
  email: 'always',
  inApp: { audience: 'customer' },
};

export const ROUTING: Record<NotificationEvent, Route> = {
  'user.welcome': { email: 'always' },
  'auth.verify_email': { email: 'always' },
  'auth.password_reset': { email: 'always' },
  'order.placed': CUSTOMER_ORDER,
  'order.confirmed': CUSTOMER_ORDER,
  'order.dispatched': CUSTOMER_ORDER,
  'order.delivered': CUSTOMER_ORDER,
  'order.cancelled': CUSTOMER_ORDER,
  'order.payment_received': CUSTOMER_ORDER,
  'order.payment_rejected': CUSTOMER_ORDER,
  'order.placed.staff': {
    email: 'staff-optional',
    inApp: { audience: 'staff', permission: 'orders.view' },
  },
  'order.receipt_uploaded.staff': {
    email: 'staff-optional',
    inApp: { audience: 'staff', permission: 'orders.verify_payment' },
  },
  'rfp.inquiry': {
    email: 'staff-optional',
    inApp: { audience: 'staff', adminOnly: true },
  },
};
