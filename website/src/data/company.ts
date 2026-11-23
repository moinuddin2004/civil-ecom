/**
 * COMPANY CONTENT — stats, philosophy, mission, values, timeline,
 * process and leadership. Shown on the Home and About pages.
 *
 * NOTE: sample data — replace with verified figures.
 */

export interface Stat {
  value: number;
  suffix: string;
  label: string;
}

export const stats: Stat[] = [
  { value: 20, suffix: '+', label: 'Years active' },
  { value: 750, suffix: '+', label: 'Projects delivered' },
  { value: 25, suffix: 'M+', label: 'Sq. ft. engineered' },
  { value: 80, suffix: '+', label: 'PEC engineers' },
  { value: 3, suffix: '', label: 'Regional offices' },
  { value: 100, suffix: '%', label: 'NOC compliance' },
];

export const hero = {
  /** Small line above the headline — leave empty ('') to hide it */
  eyebrow: '',
  titleLines: ['Architectural', 'Brilliance.', 'Structural', 'Permanence.'],
  text: 'Code-compliant, optimised engineering — from grand master plans to the towers that shape Pakistan’s skylines.',
  slides: [
    { image: 'hero/residence-dusk.jpg', caption: 'Luxury Residential', place: 'DHA, Lahore' },
    { image: 'hero/glass-towers.jpg', caption: 'Commercial High-Rise', place: 'Clifton, Karachi' },
    { image: 'hero/city-night.jpg', caption: 'Urban Infrastructure', place: 'Islamabad' },
  ],
};

export const intro = {
  eyebrow: 'Who we are',
  title: 'Engineering the frameworks behind Pakistan’s skylines.',
  paragraphs: [
    'Since 2005, Aricon has grown from a structural design office in Karachi into a full EPC partner for the country’s leading developers, industries and public authorities.',
    'Our multidisciplinary teams take projects from feasibility and master planning through structure, services, approvals and construction — under one roof, with one point of accountability.',
  ],
};

export const philosophy = [
  {
    topic: 'On vertical development',
    quote:
      'Vertical development is not merely about reaching the clouds; it is the ultimate test of engineering against the raw forces of nature. Every floor is a testament to structural precision.',
    source: 'The Aricon High-Rise Division',
  },
  {
    topic: 'On land development',
    quote:
      'Land development is the canvas of civilisation. How we plan our communities and infrastructure today will shape the economic and social flow of our cities for the next century.',
    source: 'The Aricon Urban Planning Board',
  },
];

export const process = [
  {
    title: 'Consult',
    text: 'We study your site, brief and budget, and test feasibility before anything is drawn.',
  },
  {
    title: 'Design',
    text: 'Architecture, structure and services are developed together in a coordinated model.',
  },
  {
    title: 'Approve',
    text: 'Complete submissions move quickly through SBCA, LDA, CDA and every required NOC.',
  },
  {
    title: 'Build',
    text: 'Our contractors and resident engineers build exactly what was designed — safely.',
  },
  {
    title: 'Handover',
    text: 'As-built records, testing and commissioning, and support long after handover.',
  },
];

export const mission = {
  mission:
    'To deliver rigorous, code-compliant and optimised engineering that gives every client a safer, more valuable building.',
  vision:
    'To be Pakistan’s most trusted EPC partner — the name behind the country’s most ambitious skylines and communities.',
};

export const values = [
  { title: 'Precision', text: 'Every calculation checked, every drawing coordinated, every pour inspected.' },
  { title: 'Integrity', text: 'Honest advice, transparent costs and no shortcuts on safety.' },
  { title: 'Permanence', text: 'We design for the next century, not the next quarter.' },
  { title: 'Innovation', text: 'BIM, advanced analysis and sustainable design as standard practice.' },
];

export const timeline = [
  { year: '2005', title: 'Founded in Karachi', text: 'Aricon opens as a structural design consultancy.' },
  { year: '2010', title: 'Lahore office', text: 'Expansion into Punjab to serve DHA and Bahria developments.' },
  { year: '2014', title: 'PEC Tier-1', text: 'Registered in the highest category of the Pakistan Engineering Council.' },
  { year: '2018', title: 'Islamabad & BIM', text: 'Third regional office and a dedicated BIM division.' },
  { year: '2021', title: 'Turnkey EPC', text: 'Construction execution added for full design-and-build delivery.' },
  { year: '2025', title: '750+ projects', text: 'A portfolio spanning every major sector across Pakistan.' },
];

/** Display the role until the person's name is available. */
export const leadership: { name?: string; role: string; credentials: string }[] = [
  { role: 'Managing Director', credentials: 'Principal Structural Engineer' },
  { role: 'Director, Architecture', credentials: 'Lead Architect & Planner' },
  { role: 'Director, Construction', credentials: 'EPC & Project Delivery' },
  { role: 'Head of MEP', credentials: 'Building Services Engineering' },
];
