/**
 * SERVICES — grouped into four divisions.
 * Each service automatically gets its own page at /services/<slug>.
 * `image` is a path inside src/assets/images.
 */

export interface Division {
  id: string;
  title: string;
  description: string;
  image: string;
}

export interface Service {
  slug: string;
  title: string;
  division: Division['id'];
  /** One-line summary for cards and lists */
  summary: string;
  /** Longer paragraph for the service page */
  description: string;
  /** Bullet points on the service page */
  highlights: string[];
  image: string;
}

export const divisions: Division[] = [
  {
    id: 'structural-civil',
    title: 'Structural & Civil',
    description:
      'Rigorous analysis and design for high-rises, deep foundations, infrastructure and seismic resilience.',
    image: 'hero/glass-towers.jpg',
  },
  {
    id: 'architecture-planning',
    title: 'Architecture & Planning',
    description:
      'Spatial design, master planning and interiors that balance land value, light and lasting character.',
    image: 'about/facade.jpg',
  },
  {
    id: 'turnkey-construction',
    title: 'Turnkey Construction',
    description:
      'End-to-end delivery — building services, cost optimisation and project control from paper to concrete.',
    image: 'pages/services.jpg',
  },
  {
    id: 'supervision-approvals',
    title: 'Supervision & Approvals',
    description:
      'PEC-registered engineers on site and fast-tracked regulatory submissions with every authority.',
    image: 'about/site-team.jpg',
  },
];

export const services: Service[] = [
  // ── Structural & Civil ────────────────────────────────────
  {
    slug: 'structural-engineering',
    title: 'Structural Engineering',
    division: 'structural-civil',
    summary:
      'Our flagship service — ETABS and SAP2000 analysis for high-rises, deep foundations and dynamic loads.',
    description:
      'Structure is where Aricon began, and it remains the core of everything we deliver. Our engineers model every building in ETABS and SAP2000, testing it against wind, seismic and dynamic load scenarios before a single drawing is issued for construction. The result is a frame that is safe, code-compliant and economical to build.',
    highlights: [
      'High-rise and podium structures in RCC, steel and composite',
      'Deep foundations, rafts and pile design',
      'Wind, seismic and dynamic load analysis (ACI / UBC / BCP)',
      'Issued-for-construction (GFC) drawings and bar schedules',
    ],
    image: 'hero/glass-towers.jpg',
  },
  {
    slug: 'civil-infrastructure',
    title: 'Civil Infrastructure',
    division: 'structural-civil',
    summary:
      'Road networks, bridges, culverts and retaining walls for industrial parks and mega housing societies.',
    description:
      'Large developments live or die by the quality of their infrastructure. We engineer the roads, bridges, culverts and retaining structures that move people and goods through industrial parks and housing societies — designed for heavy loads and decades of service.',
    highlights: [
      'Road and pavement design for heavy traffic',
      'Bridges, underpasses and box culverts',
      'Retaining walls and slope stabilisation',
      'Grading, earthworks and site levelling plans',
    ],
    image: 'sectors/infrastructure.jpg',
  },
  {
    slug: 'geotechnical-strategy',
    title: 'Geotechnical Strategy',
    division: 'structural-civil',
    summary:
      'Soil investigations, bore-hole analysis and ground-improvement strategies for fail-proof foundations.',
    description:
      'Every great building starts below ground. We coordinate soil investigations, interpret bore-hole data and recommend the ground-improvement approach that gives your foundations the strongest possible start — without over-designing them.',
    highlights: [
      'Planning and supervision of soil investigations',
      'Bore-hole and laboratory data interpretation',
      'Ground improvement and dewatering strategy',
      'Foundation system recommendations',
    ],
    image: 'projects/indus-logistics-park.jpg',
  },
  {
    slug: 'seismic-retrofitting',
    title: 'Seismic Retrofitting',
    division: 'structural-civil',
    summary:
      'Structural audits, NDT testing and capacity upgrades that bring ageing buildings up to modern codes.',
    description:
      'Many buildings in Pakistan were designed before current seismic codes. Our audit teams assess existing structures with non-destructive testing, then design targeted strengthening so the building can stay in service safely.',
    highlights: [
      'Condition surveys and structural audits',
      'Non-destructive testing (NDT) and core sampling',
      'Jacketing, FRP wrapping and steel strengthening',
      'Change-of-use and vertical extension studies',
    ],
    image: 'insights/seismic-design.jpg',
  },
  {
    slug: 'public-health-engineering',
    title: 'Public Health Engineering',
    division: 'structural-civil',
    summary:
      'Storm-water drainage, sewage treatment plants and municipal fresh-water distribution networks.',
    description:
      'Clean water in, waste water safely out. We use hydrology modelling to design storm-water drainage, sewage treatment plants and fresh-water distribution for communities of every size.',
    highlights: [
      'Hydrology and storm-water modelling',
      'Sewage treatment plant (STP) design',
      'Water supply and distribution networks',
      'Building plumbing and drainage systems',
    ],
    image: 'sectors/infrastructure.jpg',
  },

  // ── Architecture & Planning ───────────────────────────────
  {
    slug: 'architectural-design',
    title: 'Architectural Design',
    division: 'architecture-planning',
    summary:
      'Form meeting function — spatial solutions that maximise land use, daylight and aesthetic presence.',
    description:
      'Good architecture earns its keep. Our architects shape buildings that make the most of every square foot of land, bring in natural light and give developers an address people remember — while staying buildable and on budget.',
    highlights: [
      'Concept design and feasibility massing',
      'Residential, commercial and mixed-use buildings',
      'Facade design and material selection',
      'Detailed design and construction drawings',
    ],
    image: 'about/facade.jpg',
  },
  {
    slug: 'urban-master-planning',
    title: 'Urban Master Planning',
    division: 'architecture-planning',
    summary:
      'Housing societies and commercial hubs planned around traffic flow, zoning and liveability.',
    description:
      'Master planning sets the economic and social flow of a community for generations. We plan housing societies and commercial districts with clear zoning, efficient circulation and green space that adds lasting value.',
    highlights: [
      'Land-use and zoning plans',
      'Traffic and circulation studies',
      'Plot subdivision and infrastructure layout',
      'Parks, amenities and public realm design',
    ],
    image: 'hero/city-night.jpg',
  },
  {
    slug: 'interior-architecture',
    title: 'Interior Architecture',
    division: 'architecture-planning',
    summary:
      'Corporate workplaces and luxury residences built on spatial psychology, premium finishes and light.',
    description:
      'Interiors are where people actually experience a building. We design corporate workplaces and luxury homes that feel calm, work hard and age gracefully — with lighting and finishes specified to the detail.',
    highlights: [
      'Workplace strategy and space planning',
      'Luxury residential interiors',
      'Lighting design and finish specification',
      'Custom joinery and FF&E coordination',
    ],
    image: 'about/interior.jpg',
  },
  {
    slug: 'green-building',
    title: 'Green Building (LEED)',
    division: 'architecture-planning',
    summary:
      'Passive cooling, solar integration and sustainable materials to achieve LEED certification.',
    description:
      'Sustainable buildings cost less to run and are easier to lease. We advise on passive cooling, solar integration and responsible material sourcing, and guide developers through the LEED certification process.',
    highlights: [
      'Passive design and energy modelling',
      'Solar PV and renewable integration',
      'Sustainable material sourcing',
      'LEED documentation and certification support',
    ],
    image: 'insights/green-building.jpg',
  },
  {
    slug: 'bim-modeling',
    title: 'BIM Modeling',
    division: 'architecture-planning',
    summary:
      'Intelligent 3D models up to LOD 500 that resolve clashes digitally before a brick is laid.',
    description:
      'Building Information Modelling brings every discipline into one coordinated model. We catch clashes between structure, architecture and services on screen — not on site — saving time, material and money.',
    highlights: [
      'Multi-discipline BIM coordination',
      'Clash detection and resolution reports',
      'Quantity take-offs from the model',
      'As-built models up to LOD 500',
    ],
    image: 'projects/civic-arts-center.jpg',
  },

  // ── Turnkey Construction ──────────────────────────────────
  {
    slug: 'construction-execution',
    title: 'Construction Execution',
    division: 'turnkey-construction',
    summary:
      'General contracting and turnkey delivery — machinery, labour and materials managed end-to-end.',
    description:
      'From paper to concrete. As general contractor we take full responsibility for building your project — mobilising heavy machinery, skilled labour and materials, and handing over a finished building on schedule.',
    highlights: [
      'Turnkey EPC contracts',
      'Grey structure and finishing works',
      'Procurement and supply-chain management',
      'Health, safety and environment (HSE) systems',
    ],
    image: 'pages/services.jpg',
  },
  {
    slug: 'mep-engineering',
    title: 'MEP Engineering',
    division: 'turnkey-construction',
    summary:
      'Optimised HVAC, load-calculated electrical systems and fire suppression for large commercial footprints.',
    description:
      'Mechanical, electrical and plumbing systems are a building’s life support. We design efficient HVAC, properly sized electrical distribution and code-compliant fire protection for buildings of every scale.',
    highlights: [
      'HVAC design and heat-load calculations',
      'Power distribution, lighting and ELV',
      'Fire detection and suppression systems',
      'Vertical transportation coordination',
    ],
    image: 'projects/nexgen-data-center.jpg',
  },
  {
    slug: 'value-engineering',
    title: 'Value Engineering',
    division: 'turnkey-construction',
    summary:
      'Design reviews that optimise steel and concrete ratios — lower CAPEX with no loss of integrity.',
    description:
      'Value engineering is about spending money where it matters. We review designs line by line to optimise steel and concrete quantities, simplify details and cut capital cost without compromising safety.',
    highlights: [
      'Independent design reviews',
      'Steel and concrete ratio optimisation',
      'Alternative system studies',
      'Cost-benefit reporting for developers',
    ],
    image: 'pages/about.jpg',
  },
  {
    slug: 'project-management',
    title: 'Project Management',
    division: 'turnkey-construction',
    summary:
      'End-to-end PMO — stakeholder communication, timeline tracking and strict budget control.',
    description:
      'Large projects involve many hands. Our project management office keeps owners, consultants and contractors aligned — tracking every milestone and every rupee so your project lands on time and on budget.',
    highlights: [
      'Master scheduling and progress tracking',
      'Cost control and cash-flow forecasting',
      'Contract administration',
      'Risk management and reporting',
    ],
    image: 'about/partnership.jpg',
  },

  // ── Supervision & Approvals ───────────────────────────────
  {
    slug: 'resident-supervision',
    title: 'Resident Supervision',
    division: 'supervision-approvals',
    summary:
      'Full-time PEC-registered engineers on site — zero deviation from GFC drawings.',
    description:
      'Design quality means nothing if it isn’t built correctly. Our resident engineers are on site full-time, checking reinforcement, concrete pours and workmanship so the building matches the approved drawings exactly.',
    highlights: [
      'Full-time resident engineers',
      'QA/QC of steel fixing and concrete pours',
      'Material testing and inspection records',
      'Daily and monthly progress reporting',
    ],
    image: 'about/site-team.jpg',
  },
  {
    slug: 'regulatory-approvals',
    title: 'Regulatory Approvals',
    division: 'supervision-approvals',
    summary:
      'Fast submission drawings for SBCA, LDA, CDA, EPA and Civil Aviation NOCs.',
    description:
      'Approvals can stall a project for months. We know the requirements of every major authority and prepare complete, compliant submission drawings that move through the process quickly.',
    highlights: [
      'SBCA, LDA and CDA building plan approvals',
      'EPA environmental approvals',
      'Civil Aviation height NOCs',
      'Fire and utility NOCs',
    ],
    image: 'pages/careers.jpg',
  },
];

export const getDivision = (id: string) => divisions.find((d) => d.id === id);
export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const servicesByDivision = (id: string) => services.filter((s) => s.division === id);
