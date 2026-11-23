'use client';

import { PackageSearch } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ReactElement } from 'react';
import {
  Dialog, DialogBody, DialogCloseButton, DialogContent, DialogDescription, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { routes } from '@/lib/routes';
import { TrackOrderForm } from './track-order-form';

type TrackOrderDialogProps = { trigger: ReactElement; directEntry?: never } | { directEntry: true; trigger?: never };

export function TrackOrderDialog({ trigger, directEntry }: TrackOrderDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(Boolean(directEntry));

  function changeOpen(next: boolean) {
    setOpen(next);
    if (directEntry && !next) router.replace(routes.home, { scroll: false });
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent size="md" className="max-h-[calc(100dvh-2rem)] gap-0 overflow-hidden p-0">
        <div className="flex shrink-0 items-center gap-3 border-b border-concrete-150 py-4 pr-16 pl-5 sm:pl-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-blueprint-50 text-blueprint">
            <PackageSearch aria-hidden strokeWidth={1.75} className="size-5" />
          </span>
          <DialogTitle>Track your order</DialogTitle>
        </div>
        <DialogBody className="gap-5 p-5 sm:p-6">
          <DialogDescription>
            Enter the 6-digit code from your confirmation email or order details.
          </DialogDescription>
          <TrackOrderForm />
          <Link
            href={routes.accountOrders}
            onNavigate={() => setOpen(false)}
            className="self-center rounded-sm text-sm font-medium text-blueprint hover:underline focus-visible:outline-2"
          >
            See all your orders
          </Link>
        </DialogBody>
        <DialogCloseButton label="Close order tracking" className="absolute top-3.5 right-3" />
      </DialogContent>
    </Dialog>
  );
}
