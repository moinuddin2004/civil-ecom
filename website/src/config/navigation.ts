/**
 * NAVIGATION — header menu and footer link groups.
 * Add / remove / reorder links here.
 */

export interface NavLink {
  label: string;
  href: string;
}

export const mainNav: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Projects', href: '/projects' },
  { label: 'Insights', href: '/insights' },
  { label: 'Careers', href: '/careers' },
];

/** The highlighted button at the end of the header */
export const headerCta: NavLink = { label: 'Start a project', href: '/contact#inquiry' };

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: 'Divisions',
    links: [
      { label: 'Structural & Civil', href: '/services#structural-civil' },
      { label: 'Architecture & Planning', href: '/services#architecture-planning' },
      { label: 'Turnkey Construction', href: '/services#turnkey-construction' },
      { label: 'Supervision & Approvals', href: '/services#supervision-approvals' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Corporate Profile', href: '/about' },
      { label: 'Project Portfolio', href: '/projects' },
      { label: 'Insights', href: '/insights' },
      { label: 'Careers', href: '/careers' },
      { label: 'Contact', href: '/contact' },
    ],
  },
];

export const legalNav: NavLink[] = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Engagement', href: '/terms' },
];
