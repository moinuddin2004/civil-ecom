'use client';

import type { CategoryNode, DeliveryAreaDTO } from '@aricon/shared';
import { LayoutGrid, PackageSearch, Phone, ShoppingCart, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { NotificationBell } from '@/components/notifications/notification-bell';
import { WhatsAppIcon } from '@/components/shop/whatsapp-icon';
import { useCart } from '@/lib/cart/cart-context';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/lib/session/customer-session';
import { AreaSelector } from './area-selector';
import { CategoryMenu, CategoryMenuButton } from './category-menu';
import { SearchBar } from './search-bar';
import { iconProps } from './styles';
import { TrackOrderDialog } from './track-order-dialog';

/**
 * Quiet utility link in the department bar (track order, call, WhatsApp): muted so the departments
 * lead, 44 px tall, with a short divider on its left from md up.
 */
const UTILITY_LINK_CLASS = cn(
  'relative flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium whitespace-nowrap text-ink-700 transition-colors hover:text-blueprint',
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blueprint',
  'before:hidden before:absolute before:top-1/2 before:left-0 before:h-4 before:w-px before:-translate-y-1/2 before:bg-concrete-200 md:before:block',
);

export interface HeaderProps {
  categories: CategoryNode[];
  areas: DeliveryAreaDTO[];
  whatsapp?: string | null;
  phone?: string | null;
}

/**
 * Global storefront header (SPEC §8.2, DESIGN.md §8.1): white bar with logo, categories, search,
 * area selector, account and cart; below it a thin bar with department links on the left and a
 * muted utility group (track order, call, WhatsApp) on the right, or the area chip on mobile.
 */
export function Header({ categories, areas, whatsapp, phone }: HeaderProps) {
  const { pricedCart } = useCart();
  const itemCount = pricedCart.itemCount;
  const customer = useCustomer();
  const pathname = usePathname();
  const deptListRef = useRef<HTMLUListElement>(null);
  const deptHasMore = useHasMoreToTheRight(deptListRef);

  return (
    <header className="sticky top-0 z-30 flex flex-col">
      <div className="bg-surface text-ink">
        <div className="mx-auto flex h-14 max-w-content items-center gap-2 px-2 md:h-18 md:gap-4 md:px-8">
          <div className="lg:hidden">
            <CategoryMenu categories={categories} trigger={<CategoryMenuButton />} />
          </div>

          <Link href={routes.home} className="flex shrink-0 items-baseline gap-1.5 font-display">
            <span className="text-xl font-bold tracking-wordmark md:text-[1.625rem]">ARICON</span>
            <span className="hidden text-lg font-medium text-cement sm:inline md:text-xl">Shop</span>
          </Link>

          <div className="hidden lg:block">
            <CategoryMenu
              categories={categories}
              trigger={
                <button
                  type="button"
                  className="flex h-10 shrink-0 items-center gap-2 rounded-md bg-concrete-100 px-4 text-sm font-semibold whitespace-nowrap text-ink hover:bg-concrete-150"
                >
                  <LayoutGrid {...iconProps} className="size-4.5" />
                  All categories
                </button>
              }
            />
          </div>

          <SearchBar className="hidden flex-1 lg:block" />

          <div className="ml-auto flex items-center gap-1 md:gap-2">
            <div className="hidden md:block">
              <AreaSelector areas={areas} tone="onSurface" />
            </div>
            {customer ? <NotificationBell key={customer.id} scope="customer" userId={customer.id} /> : null}
            <Link
              href={customer ? routes.account : routes.login()}
              aria-label={customer ? 'My account' : 'Log in'}
              className="flex size-11 items-center justify-center text-ink hover:text-blueprint"
            >
              <User {...iconProps} className="size-6" />
            </Link>
            <Link
              href={routes.cart}
              aria-label={`Cart, ${itemCount} item${itemCount === 1 ? '' : 's'}`}
              className="relative flex size-11 items-center justify-center text-ink hover:text-blueprint"
            >
              <ShoppingCart {...iconProps} className="size-6" />
              {itemCount > 0 ? (
                <span className="absolute top-1 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-amber px-1 text-[11px] font-bold text-ink tabular-nums">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              ) : null}
            </Link>
          </div>
        </div>

        <div className="px-2 pb-3 lg:hidden">
          <SearchBar size="md" />
        </div>
      </div>

      <div className="border-b border-concrete-150 bg-surface">
        <div className="mx-auto flex h-11 max-w-content items-center gap-3 px-2 md:px-8">
          <div className="md:hidden">
            <AreaSelector areas={areas} tone="onSurface" />
          </div>

          <nav aria-label="Departments" className="hidden h-full min-w-0 flex-1 md:block">
            <ul
              ref={deptListRef}
              className={cn(
                '-ml-2.5 flex h-full items-stretch overflow-x-auto scrollbar-none',
                deptHasMore && 'mask-r-from-[calc(100%-2.5rem)]',
              )}
            >
              {categories.map((category) => {
                const href = routes.category(category.slug);
                const isActive = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <li key={category.id} className="flex shrink-0">
                    <Link
                      href={href}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'relative flex items-center rounded-md px-2.5 text-sm whitespace-nowrap transition-colors',
                        'after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:rounded-full after:transition-colors',
                        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blueprint',
                        isActive
                          ? 'font-semibold text-ink after:bg-amber'
                          : 'font-medium text-ink-700 hover:text-ink hover:after:bg-concrete-200',
                      )}
                    >
                      {category.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="-mr-2.5 ml-auto flex shrink-0 items-center">
            <TrackOrderDialog
              trigger={
                <button type="button" className={UTILITY_LINK_CLASS}>
                  <PackageSearch {...iconProps} className="size-4" />
                  Track order
                </button>
              }
            />
            {phone ? (
              <a
                href={`tel:${phone.replace(/\s+/g, '')}`}
                aria-label={`Call us on ${phone}`}
                className={cn(UTILITY_LINK_CLASS, 'hidden xl:flex')}
              >
                <Phone {...iconProps} className="size-4" />
                <span className="tabular-nums">{phone}</span>
              </a>
            ) : null}
            {whatsapp ? (
              <a
                href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with us on WhatsApp (opens in a new tab)"
                className={cn(UTILITY_LINK_CLASS, 'hidden xl:flex')}
              >
                <WhatsAppIcon className="size-4" />
                WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}

/**
 * True while a horizontally scrolling list still has items hidden past its right edge, so the bar
 * can fade that edge instead of cutting a department name in half.
 */
function useHasMoreToTheRight(ref: RefObject<HTMLElement | null>): boolean {
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setHasMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [ref]);

  return hasMore;
}
