/**
 * PROJECTS — the portfolio.
 * Each project automatically gets its own page at /projects/<slug>.
 *
 *  - `category` must match a sector `id` from sectors.ts
 *  - `services` must match service `slug`s from services.ts
 *  - `featured: true` shows the project on the home page (first 3)
 *  - images are paths inside src/assets/images
 *
 * NOTE: sample data — replace with real project details.
 */

export type ProjectStatus = 'Completed' | 'Under Construction' | 'Design Phase';

export interface Project {
  slug: string;
  title: string;
  category: string;
  location: string;
  year: number;
  client: string;
  area: string;
  status: ProjectStatus;
  featured?: boolean;
  summary: string;
  description: string[];
  services: string[];
  image: string;
  gallery?: string[];
}

export const projects: Project[] = [
  {
    slug: 'meridian-corporate-tower',
    title: 'Meridian Corporate Tower',
    category: 'commercial',
    location: 'Clifton, Karachi',
    year: 2024,
    client: 'Private Developer',
    area: '620,000 sq ft',
    status: 'Completed',
    featured: true,
    summary: 'A 32-storey Grade-A office tower with a five-level podium on Karachi’s coastline.',
    description: [
      'Meridian rises 32 storeys above a five-level podium of retail and parking. Exposed to strong coastal winds and Karachi’s seismic zone, the tower required a rigorous structural approach from day one.',
      'Aricon delivered the complete structural design using a core-and-outrigger system that keeps floor plates column-free, alongside full MEP design and resident supervision through construction.',
    ],
    services: ['structural-engineering', 'mep-engineering', 'resident-supervision', 'regulatory-approvals'],
    image: 'projects/meridian-tower.jpg',
    gallery: ['hero/glass-towers.jpg', 'sectors/commercial.jpg'],
  },
  {
    slug: 'the-crescent-residence',
    title: 'The Crescent Residence',
    category: 'residential',
    location: 'DHA Phase VI, Lahore',
    year: 2023,
    client: 'Private Client',
    area: '14,500 sq ft',
    status: 'Completed',
    featured: true,
    summary: 'A cantilevered family residence arranged around a reflecting pool.',
    description: [
      'Designed for a multi-generational family, The Crescent opens fully to its garden with a dramatic cantilevered upper floor that shades the living spaces below.',
      'Architecture, structure and interiors were delivered by a single Aricon team, keeping the design intent intact from first sketch to final finish.',
    ],
    services: ['architectural-design', 'structural-engineering', 'interior-architecture'],
    image: 'projects/crescent-residence.jpg',
    gallery: ['about/interior.jpg', 'projects/coastal-villa.jpg'],
  },
  {
    slug: 'margalla-hills-resort',
    title: 'Margalla Hills Resort',
    category: 'hospitality',
    location: 'Islamabad',
    year: 2025,
    client: 'Hospitality Group',
    area: '210,000 sq ft',
    status: 'Under Construction',
    featured: true,
    summary: 'A terraced hillside resort with 120 keys, spa and conference centre.',
    description: [
      'Stepping down a steep hillside, the resort is organised as a series of terraces so every room looks out over the valley.',
      'Slope stabilisation, retaining structures and a careful geotechnical strategy were central to making the site buildable.',
    ],
    services: ['architectural-design', 'structural-engineering', 'geotechnical-strategy', 'project-management'],
    image: 'projects/margalla-resort.jpg',
    gallery: ['sectors/hospitality.jpg'],
  },
  {
    slug: 'gulberg-business-square',
    title: 'Gulberg Business Square',
    category: 'commercial',
    location: 'Gulberg III, Lahore',
    year: 2022,
    client: 'Corporate Developer',
    area: '480,000 sq ft',
    status: 'Completed',
    summary: 'Twin office towers linked by a landscaped podium and public plaza.',
    description: [
      'Two towers share a common podium and basement, giving the developer flexibility to lease floors to a single tenant or many.',
      'BIM coordination across all disciplines removed hundreds of clashes before construction began.',
    ],
    services: ['structural-engineering', 'bim-modeling', 'value-engineering'],
    image: 'projects/gulberg-square.jpg',
  },
  {
    slug: 'indus-logistics-park',
    title: 'Indus Logistics Park',
    category: 'industrial',
    location: 'Port Qasim, Karachi',
    year: 2024,
    client: 'Industrial Group',
    area: '85 acres',
    status: 'Under Construction',
    summary: 'An 85-acre logistics park with PEB warehouses and heavy-duty road network.',
    description: [
      'The park combines pre-engineered steel warehouses with internal roads designed for continuous container traffic.',
      'Aricon led site grading, infrastructure, drainage and warehouse foundations on challenging coastal soil.',
    ],
    services: ['civil-infrastructure', 'geotechnical-strategy', 'public-health-engineering'],
    image: 'projects/indus-logistics-park.jpg',
  },
  {
    slug: 'shifa-care-medical-complex',
    title: 'Shifa Care Medical Complex',
    category: 'healthcare-education',
    location: 'Islamabad',
    year: 2023,
    client: 'Healthcare Trust',
    area: '260,000 sq ft',
    status: 'Completed',
    summary: 'A 300-bed hospital with critical-care wings and medical gas systems.',
    description: [
      'Hospitals are among the most demanding buildings to engineer, with strict requirements for air quality, power redundancy and seismic performance.',
      'The complex was designed as an essential facility, able to remain operational after a major earthquake.',
    ],
    services: ['structural-engineering', 'mep-engineering', 'project-management'],
    image: 'projects/shifa-medical-complex.jpg',
  },
  {
    slug: 'emerald-avenue-mall',
    title: 'Emerald Avenue Mall',
    category: 'retail',
    location: 'Bahria Town, Karachi',
    year: 2022,
    client: 'Retail Developer',
    area: '750,000 sq ft',
    status: 'Completed',
    summary: 'A four-level retail and entertainment destination with food court and cinema.',
    description: [
      'Long-span floors and a central atrium create open, flexible retail space with natural light reaching every level.',
      'Value engineering reduced structural steel tonnage significantly without affecting the design.',
    ],
    services: ['architectural-design', 'value-engineering', 'mep-engineering'],
    image: 'projects/emerald-avenue.jpg',
  },
  {
    slug: 'nexgen-data-center',
    title: 'NexGen Data Center',
    category: 'data-centers',
    location: 'Islamabad',
    year: 2025,
    client: 'Technology Company',
    area: '95,000 sq ft',
    status: 'Design Phase',
    summary: 'A Tier-III data centre with redundant cooling and heavy-load floors.',
    description: [
      'Data halls demand floors that carry heavy rack loads and cooling systems that never stop.',
      'The design includes N+1 cooling, dual power paths and a secure perimeter.',
    ],
    services: ['structural-engineering', 'mep-engineering', 'bim-modeling'],
    image: 'projects/nexgen-data-center.jpg',
  },
  {
    slug: 'sapphire-villas',
    title: 'Sapphire Villas',
    category: 'residential',
    location: 'DHA Phase VIII, Karachi',
    year: 2024,
    client: 'Residential Developer',
    area: '48 villas',
    status: 'Completed',
    summary: 'A gated community of 48 contemporary villas with shared amenities.',
    description: [
      'Each villa type was standardised for efficient construction while keeping distinct facades for every street.',
      'Aricon provided architecture, structure and full construction execution.',
    ],
    services: ['architectural-design', 'construction-execution', 'resident-supervision'],
    image: 'projects/sapphire-villas.jpg',
  },
  {
    slug: 'skyline-residency',
    title: 'Skyline Residency',
    category: 'residential',
    location: 'Gulshan-e-Iqbal, Karachi',
    year: 2023,
    client: 'Residential Developer',
    area: '340,000 sq ft',
    status: 'Completed',
    summary: 'A 22-storey apartment tower with 180 homes and rooftop amenities.',
    description: [
      'Efficient floor plans give every apartment cross-ventilation and generous balconies.',
      'SBCA approvals were secured in record time thanks to complete, compliant submissions.',
    ],
    services: ['structural-engineering', 'regulatory-approvals', 'resident-supervision'],
    image: 'projects/skyline-residency.jpg',
  },
  {
    slug: 'civic-arts-center',
    title: 'Civic Arts Center',
    category: 'infrastructure',
    location: 'Islamabad',
    year: 2021,
    client: 'Public Authority',
    area: '120,000 sq ft',
    status: 'Completed',
    summary: 'A sculptural cultural venue with an 800-seat auditorium and galleries.',
    description: [
      'The folded-plate roof spans the auditorium without internal columns.',
      'Complex geometry was coordinated entirely in BIM, from steel connections to acoustic panels.',
    ],
    services: ['architectural-design', 'structural-engineering', 'bim-modeling'],
    image: 'projects/civic-arts-center.jpg',
  },
  {
    slug: 'coastal-villa',
    title: 'Coastal Villa',
    category: 'residential',
    location: 'Emaar Crescent Bay, Karachi',
    year: 2025,
    client: 'Private Client',
    area: '9,800 sq ft',
    status: 'Under Construction',
    summary: 'A white-rendered seaside home with infinity pool and roof terraces.',
    description: [
      'Clean geometry and deep overhangs keep the interior cool through Karachi’s long summers.',
      'Marine-grade detailing protects the structure from salt-laden sea air.',
    ],
    services: ['architectural-design', 'structural-engineering', 'green-building'],
    image: 'projects/coastal-villa.jpg',
  },
];

export const featuredProjects = () => projects.filter((p) => p.featured).slice(0, 3);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const projectsByService = (slug: string) => projects.filter((p) => p.services.includes(slug));
