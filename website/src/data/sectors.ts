/**
 * SECTORS — the industries Aricon works in.
 * The `id` is also used as a project category (see projects.ts).
 */

export interface Sector {
  id: string;
  title: string;
  description: string;
  image: string;
}

export const sectors: Sector[] = [
  {
    id: 'commercial',
    title: 'Commercial High-Rises',
    description: 'Corporate towers, IT parks and mixed-use vertical complexes.',
    image: 'sectors/commercial.jpg',
  },
  {
    id: 'residential',
    title: 'Luxury Residential',
    description: 'High-end villas, apartment buildings and large housing societies.',
    image: 'sectors/residential.jpg',
  },
  {
    id: 'industrial',
    title: 'Industrial & Logistics',
    description: 'Manufacturing plants, PEB warehouses and energy facilities.',
    image: 'sectors/industrial.jpg',
  },
  {
    id: 'healthcare-education',
    title: 'Healthcare & Education',
    description: 'Hospitals, universities and specialised research centres.',
    image: 'sectors/healthcare-education.jpg',
  },
  {
    id: 'hospitality',
    title: 'Hospitality & Resorts',
    description: 'Five-star hotels, luxury lodges and country clubs.',
    image: 'sectors/hospitality.jpg',
  },
  {
    id: 'retail',
    title: 'Retail & Malls',
    description: 'Commercial avenues, shopping plazas and entertainment centres.',
    image: 'sectors/retail.jpg',
  },
  {
    id: 'infrastructure',
    title: 'Public Infrastructure',
    description: 'Transit stations, civic centres and highway structures.',
    image: 'sectors/infrastructure.jpg',
  },
  {
    id: 'data-centers',
    title: 'Data Centers & IT',
    description: 'High-security, hyper-cooled facilities with heavy floor loads.',
    image: 'sectors/data-centers.jpg',
  },
];

/** Short labels used in the scrolling band on the home page */
export const clientTypes = [
  'Master Real Estate Developers',
  'Heavy Manufacturing Industries',
  'Corporate Headquarters',
  'National Healthcare Networks',
  'Public Infrastructure Authorities',
  'Data Centers & Tech Hubs',
];

export const getSector = (id: string) => sectors.find((s) => s.id === id);
