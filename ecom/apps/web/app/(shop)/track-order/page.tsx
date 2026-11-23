import type { Metadata } from 'next';
import { TrackOrderDialog } from '@/components/shop/track-order-dialog';
import HomePage from '../page';

export const metadata: Metadata = {
  title: 'Track your order',
  description: 'Check the status of your Aricon Shop order with your 6-digit tracking code.',
  robots: { index: false, follow: true },
};

/** Existing bookmarks open the same dialog over the storefront. */
export default function TrackOrderPage() {
  return (
    <>
      <HomePage />
      <TrackOrderDialog directEntry />
    </>
  );
}
