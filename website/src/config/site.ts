/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONFIG — company-wide details used on every page.
 *  Change a value here and it updates across the whole website
 *  (header, footer, contact page, SEO tags, structured data…).
 * ─────────────────────────────────────────────────────────────
 */

export const site = {
  /** Short brand name (logo, page titles) */
  name: 'Aricon',
  /** Full legal / display name */
  legalName: 'Aricon Engineering Consultants',
  /** Line shown under the logo */
  logoSubline: 'Engineering Consultants',
  tagline: 'EPC & Design Consultancy',
  foundedYear: 2005,

  /** Production URL — keep in sync with `SITE_URL` in astro.config.mjs */
  url: 'https://www.aricon.com.pk',

  /** Default SEO description (used when a page doesn't set its own) */
  description:
    'Aricon Engineering Consultants is a PEC Tier-1 EPC and design consultancy delivering structural engineering, architecture, MEP and turnkey construction across Pakistan since 2005.',

  /** Default share image (path inside src/assets/images) */
  defaultOgImage: 'hero/residence-dusk.jpg',

  locale: 'en_PK',

  theme: {
    /**
     * Theme for first-time visitors: 'dark', 'light', or 'system'
     * (follow the visitor's device setting). Visitors can switch any time
     * with the sun/moon button in the header; their choice is remembered.
     */
    default: 'light' as 'dark' | 'light' | 'system',
    /** Browser storage key that remembers the visitor's choice */
    storageKey: 'aricon-theme',
  },

  contact: {
    phone: '+92 332 2309 561',
    /** Digits only, used for tel: and WhatsApp links */
    phoneRaw: '+923322309561',
    whatsapp: '923322309561',
    /** Pre-filled text when a visitor taps the WhatsApp button (leave '' for none) */
    whatsappMessage: 'Hello Aricon, I would like to discuss a project.',
    email: 'corporate@aricon.com.pk',
    careersEmail: 'corporate@aricon.com.pk',
    hours: 'Mon – Sat, 9:00 AM – 6:00 PM',
  },

  offices: [
    {
      city: 'Karachi',
      label: 'Headquarters',
      lines: ['C-54, Block 13-D', 'Gulshan-e-Iqbal, Karachi', 'Pakistan'],
      mapQuery: 'Block 13-D Gulshan-e-Iqbal Karachi',
    },
    {
      city: 'Lahore',
      label: 'Regional Office',
      lines: ['Lahore, Pakistan'],
      mapQuery: 'Lahore, Pakistan',
    },
    {
      city: 'Islamabad',
      label: 'Regional Office',
      lines: ['Islamabad, Pakistan'],
      mapQuery: 'Islamabad, Pakistan',
    },
  ],

  /** Shown in the top of the footer and the About page */
  certifications: ['PEC Registered — Tier 1', 'SBCA / LDA / CDA Approved'],

  /**
   * Social profiles. Leave `href` empty to hide an icon.
   * Supported icons: linkedin, facebook, instagram, youtube, x
   */
  socials: [
    { label: 'LinkedIn', icon: 'linkedin', href: '' },
    { label: 'Facebook', icon: 'facebook', href: '' },
    { label: 'Instagram', icon: 'instagram', href: '' },
    { label: 'YouTube', icon: 'youtube', href: '' },
  ],

  forms: {
    /**
     * Web3Forms access key — inquiries are emailed to the address you
     * registered at https://web3forms.com (free). This key is safe to be public.
     * Paste it here, e.g. 'a1b2c3d4-....'
     */
    web3formsKey: '0037c70c-5e4b-44d1-bf6d-94e46ace621d',
    /**
     * Optional: your own / another service's JSON endpoint instead of Web3Forms.
     * If both are empty, the form falls back to opening the visitor's email app.
     */
    contactEndpoint: '',
  },
} as const;

export type Site = typeof site;
