/**
 * CAREERS — open positions and benefits.
 * Remove a job from the list to close it. Leave `openings` empty
 * and the page shows a "no open roles" message automatically.
 */

export interface Opening {
  title: string;
  department: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
  experience: string;
  summary: string;
  requirements: string[];
}

export const openings: Opening[] = [
  {
    title: 'Senior Structural Engineer',
    department: 'Structural & Civil',
    location: 'Karachi',
    type: 'Full-time',
    experience: '8+ years',
    summary: 'Lead the analysis and design of high-rise and commercial structures.',
    requirements: [
      'B.E./M.S. Civil or Structural Engineering, PEC registered',
      'Expert in ETABS, SAP2000 and SAFE',
      'Experience with high-rise and deep foundation design',
    ],
  },
  {
    title: 'Project Architect',
    department: 'Architecture & Planning',
    location: 'Lahore',
    type: 'Full-time',
    experience: '5+ years',
    summary: 'Take residential and commercial projects from concept to construction drawings.',
    requirements: [
      'B.Arch, PCATP registered',
      'Strong Revit and AutoCAD skills',
      'Portfolio of built residential or commercial work',
    ],
  },
  {
    title: 'MEP Design Engineer',
    department: 'Turnkey Construction',
    location: 'Karachi',
    type: 'Full-time',
    experience: '3+ years',
    summary: 'Design HVAC, electrical and fire-protection systems for large buildings.',
    requirements: [
      'B.E. Mechanical or Electrical, PEC registered',
      'HAP / Dialux / Revit MEP experience',
      'Knowledge of NFPA and ASHRAE standards',
    ],
  },
  {
    title: 'Resident Site Engineer',
    department: 'Supervision & Approvals',
    location: 'Islamabad',
    type: 'Full-time',
    experience: '2+ years',
    summary: 'Supervise construction quality on site and report progress daily.',
    requirements: [
      'B.E. Civil Engineering, PEC registered',
      'Site experience with RCC structures',
      'Willing to be based full-time on site',
    ],
  },
];

export const benefits = [
  { title: 'Landmark projects', text: 'Work on towers, hospitals and communities that shape Pakistan’s cities.' },
  { title: 'Mentorship', text: 'Learn directly from senior engineers with decades of experience.' },
  { title: 'Growth path', text: 'Clear career progression and support for PEC and professional exams.' },
  { title: 'Modern tools', text: 'Licensed ETABS, Revit and BIM tools on capable workstations.' },
  { title: 'Health cover', text: 'Medical insurance for you and your family.' },
  { title: 'Three cities', text: 'Opportunities in Karachi, Lahore and Islamabad.' },
];
