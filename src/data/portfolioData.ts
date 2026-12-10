export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  period: string;
  companyContext: string;
  tagline: string;
  summary: string;
  stack: string[];
  engineeringHighlights: string[];
  architectureModules: {
    layer: string;
    detail: string;
  }[];
  verifiedSpecs: {
    label: string;
    value: string;
  }[];
  accentColor: 'emerald' | 'champagne' | 'cyan';
}

export interface TimelineEntry {
  id: string;
  type: 'work' | 'education';
  period: string;
  roleOrDegree: string;
  organization: string;
  location: string;
  highlights: string[];
  badge?: string;
}

export interface ServiceOffering {
  index: string;
  title: string;
  audience: string;
  description: string;
  deliverables: string[];
}

export interface TechSkill {
  name: string;
  category: 'Frontend' | 'UI & Perf' | 'Backend & APIs' | 'Process';
  primary?: boolean;
}

export const PROFILE = {
  fullName: 'Bhardwaj Lokesh',
  displayName: 'Lokesh Bhardwaj',
  monogram: 'BL.',
  role: 'Senior Frontend Developer',
  headlineSub: 'UI Architecture, SaaS & AI Conversion Systems',
  location: 'Ahmedabad, India',
  globalMarkets: 'US · UK · EU · UAE',
  experienceYears: '4+',
  experienceSpan: 'May 2022 – Present',
  perfMetric: '30%',
  perfDescription: 'Faster Page Loads & Core Web Vitals Impact',
  email: 'lokeshbhardwajlj@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/bhardwaj-lokesh-5a412011b',
  headshotPath: '/lokesh-bhardwaj.jpg',
  languages: ['English', 'Hindi', 'Gujarati'],
};

export const TECH_STACK: TechSkill[] = [
  { name: 'React.js', category: 'Frontend', primary: true },
  { name: 'Next.js', category: 'Frontend', primary: true },
  { name: 'TypeScript', category: 'Frontend', primary: true },
  { name: 'Vue.js 2', category: 'Frontend', primary: true },
  { name: 'Vuex', category: 'Frontend' },
  { name: 'Vuetify 2', category: 'Frontend' },
  { name: 'JavaScript (ES6+)', category: 'Frontend' },
  { name: 'Tailwind CSS', category: 'UI & Perf', primary: true },
  { name: 'Material-UI', category: 'UI & Perf' },
  { name: 'SASS / CSS3', category: 'UI & Perf' },
  { name: 'HTML5', category: 'UI & Perf' },
  { name: 'Core Web Vitals', category: 'UI & Perf', primary: true },
  { name: 'Webpack & Babel', category: 'UI & Perf' },
  { name: 'Jest & RTL', category: 'UI & Perf' },
  { name: 'Responsive UI', category: 'UI & Perf' },
  { name: 'Node.js', category: 'Backend & APIs' },
  { name: 'Express.js', category: 'Backend & APIs' },
  { name: 'REST APIs', category: 'Backend & APIs', primary: true },
  { name: 'GraphQL', category: 'Backend & APIs' },
  { name: 'GitHub', category: 'Process' },
  { name: 'Jira & Confluence', category: 'Process' },
  { name: 'Agile / Scrum', category: 'Process' },
  { name: 'Code Reviews', category: 'Process' },
  { name: 'Mentorship', category: 'Process' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'harlem-wizards',
    index: '01',
    title: 'Harlem Wizards',
    period: 'Oct 2025 – Present',
    companyContext: 'Tech Initiator · Enterprise Event & Admin Platform',
    tagline: 'Mission-critical scheduling engine, capacity telemetry & multi-step assembly workflow.',
    summary:
      'Engineered enterprise administrative workflows powering live availability scheduling, FullCalendar month/date navigation, multi-step assembly operations, player assignments, and real-time overbooking protection.',
    stack: ['Vue.js 2', 'Vuetify 2', 'Vuex', 'FullCalendar', 'Axios', 'REST APIs'],
    engineeringHighlights: [
      'FullCalendar availability engine with month navigation, date-level inspection, and slot-state transitions',
      'Multi-step Assembly Scheduling Flow: date confirmation, group assignments, school & driver logistics, meeting locations, and live progress tracking',
      'Vuex + Axios REST synchronization across team/player filters, paid-event capacity limits, and unassigned records',
      'Deterministic overbooking detection preventing capacity collisions across reserved and paid slots',
    ],
    architectureModules: [
      {
        layer: 'Calendar & Slot Engine',
        detail: 'FullCalendar integration tracking available capacity vs reserved counts with date-level granular state inspection.',
      },
      {
        layer: 'Multi-Step Assembly Flow',
        detail: 'Guided step progression validating date confirmation, group allocation, school/driver details, and logistics completion.',
      },
      {
        layer: 'Vuex State & Guard Layer',
        detail: 'Centralized Vuex store managing player filters, unassigned record queues, and strict overbooking conflict guards.',
      },
    ],
    verifiedSpecs: [
      { label: 'Domain', value: 'Enterprise Event Ops' },
      { label: 'Core Engine', value: 'FullCalendar + Vuex' },
      { label: 'State Safety', value: 'Overbooking Guard' },
    ],
    accentColor: 'emerald',
  },
  {
    id: 'envesthub',
    index: '02',
    title: 'EnvestHub',
    period: 'March 2024 – Aug 2025',
    companyContext: 'Fund Management & Document Insights SaaS',
    tagline: 'Dynamic JSON schema-driven SaaS architecture & AI document assistant.',
    summary:
      'Architected scalable React.js interfaces for a fund management and document insights SaaS platform featuring dynamic JSON schema-driven rendering, database-backed document storage, and an integrated AI chatbot for document Q&A, uploads, and live record updates.',
    stack: ['React.js', 'Node.js', 'Dynamic JSON Schemas', 'AI Chatbot', 'REST APIs', 'TypeScript'],
    engineeringHighlights: [
      'Dynamic JSON schema-driven section engine persisting structured fund document data in the database and rendering insights dynamically in the UI',
      'Integrated an interactive AI chatbot grounded in stored document records so users can query fund details in natural language',
      'Enabled direct conversational workflows inside the AI chatbot to upload new documents or update stored document fields seamlessly',
      'End-to-end React.js + Node.js REST data pipelines built for financial clarity and long-term extensibility',
    ],
    architectureModules: [
      {
        layer: 'JSON Schema Renderer',
        detail: 'Declarative section factory translating stored JSON schema payloads into validated, responsive React UI modules.',
      },
      {
        layer: 'AI Document Assistant',
        detail: 'Conversational chatbot connected to database-persisted document records for instant Q&A, guided uploads, and record updates.',
      },
      {
        layer: 'REST API Integration',
        detail: 'Modular React data layer synchronized with Node.js fund management and document storage services.',
      },
    ],
    verifiedSpecs: [
      { label: 'Domain', value: 'FinTech / Fund SaaS' },
      { label: 'UI + AI', value: 'Schema UI + Chatbot' },
      { label: 'Runtime', value: 'React + Node.js' },
    ],
    accentColor: 'champagne',
  },
  {
    id: 'metrics-sellcord',
    index: '03',
    title: 'Metrics by Sellcord',
    period: 'July 2023 – Feb 2024',
    companyContext: 'Walmart Store Data Management & Analytics',
    tagline: 'Multi-store analytics dashboards with Google SSO, Stripe billing & ApexCharts telemetry.',
    summary:
      'Built high-density analytics and store management workflows for Walmart sellers, integrating Google SSO authentication, Stripe subscription payments, and interactive ApexCharts performance visualizations.',
    stack: ['React.js', 'Node.js', 'Google SSO', 'Stripe', 'ApexCharts'],
    engineeringHighlights: [
      'Interactive ApexCharts dashboards visualizing multi-store Walmart seller performance and operational KPIs',
      'Seamless Google SSO authentication flow reducing onboarding friction for enterprise store operators',
      'Integrated Stripe payment & subscription lifecycle directly within the React + Node.js SaaS flow',
    ],
    architectureModules: [
      {
        layer: 'Data Visualization Suite',
        detail: 'Responsive ApexCharts pipelines rendering high-volume store metrics with crisp dark/light hierarchy.',
      },
      {
        layer: 'Auth & Billing Core',
        detail: 'Production Google SSO login paired with Stripe subscription checkout and entitlement states.',
      },
      {
        layer: 'Full-Stack Sync',
        detail: 'Coordinated React.js client views with Node.js API endpoints for store telemetry.',
      },
    ],
    verifiedSpecs: [
      { label: 'Domain', value: 'E-Commerce Analytics' },
      { label: 'Auth & Billing', value: 'Google SSO + Stripe' },
      { label: 'Visualization', value: 'ApexCharts' },
    ],
    accentColor: 'cyan',
  },
];

export const TIMELINE: TimelineEntry[] = [
  {
    id: 'tech-initiator',
    type: 'work',
    period: 'Oct 2025 – Present',
    roleOrDegree: 'Senior Frontend Developer',
    organization: 'Tech Initiator',
    location: 'Ahmedabad, India',
    badge: 'Current Role',
    highlights: [
      'Architecting Vue.js 2 + Vuetify 2 enterprise admin platforms across scheduling, player management, event operations, and operational dashboards.',
      'Built & enhanced the Harlem Wizards platform: FullCalendar availability & scheduling, slot states, and multi-step Assembly Scheduling Flow.',
      'Implemented REST API synchronization via Axios & Vuex alongside business logic for reserved slots, paid-event capacity, and overbooking detection.',
    ],
  },
  {
    id: 'kanhasoft',
    type: 'work',
    period: 'May 2, 2022 – Sep 19, 2025',
    roleOrDegree: 'Frontend Developer',
    organization: 'Kanhasoft',
    location: 'Ahmedabad, India',
    badge: '3+ Yrs · 30% Speed Boost',
    highlights: [
      'Completed intensive 4-month React.js training followed by 3+ years delivering scalable React.js & TypeScript apps with REST and GraphQL APIs.',
      'Reduced page load time by 30% and improved Core Web Vitals across production client deliverables.',
      'Led multiple projects from inception to deployment, engineered reusable UI component libraries, mentored junior developers, and conducted code reviews.',
    ],
  },
  {
    id: 'mca',
    type: 'education',
    period: '2020 – 2022',
    roleOrDegree: 'Master of Computer Applications (MCA)',
    organization: 'Silver Oak University',
    location: 'Ahmedabad, India',
    highlights: [
      'Postgraduate degree in computer applications focused on software development, modern application architecture, and database systems.',
    ],
  },
  {
    id: 'bca',
    type: 'education',
    period: '2016 – 2019',
    roleOrDegree: 'Bachelor of Computer Applications (BCA)',
    organization: 'L.J. College of Computer Applications',
    location: 'Ahmedabad, India',
    highlights: [
      'Undergraduate degree in computer applications covering programming fundamentals, web technologies, data structures, and object-oriented systems.',
    ],
  },
];

export const SERVICES: ServiceOffering[] = [
  {
    index: '01',
    title: 'SaaS UI & Frontend Architecture Modernization',
    audience: 'For US, UK, EU & UAE SaaS Founders & Engineering Teams',
    description:
      'Transforming slow, fragmented dashboards into crisp, high-converting React, Next.js, TypeScript, or Vue systems built on reusable component libraries and deterministic state.',
    deliverables: [
      'Design System & Reusable Component Kits',
      'Dynamic JSON Schema-Driven Forms & Dashboards',
      '30%+ Load-Time Reduction & Core Web Vitals Tuning',
    ],
  },
  {
    index: '02',
    title: 'Booking Engines, Workflows & AI Receptionist Interfaces',
    audience: 'For Service Businesses, Events & Operations-Heavy Platforms',
    description:
      'Production-grade calendar scheduling, multi-step onboarding/assembly wizards, overbooking protection, and modern conversational AI receptionists ready for global clients.',
    deliverables: [
      'FullCalendar & Custom Slot-Capacity Engines',
      'Multi-Step Intake & Payment Flows (Stripe / SSO)',
      'Modular AI Chat & Booking Automation Frontends',
    ],
  },
  {
    index: '03',
    title: 'Performance, Technical SEO & Conversion Polish',
    audience: 'For Agencies & Scaling Product Teams',
    description:
      'Pinpoint frontend engineering audits, bundle & Webpack/Vite optimization, responsive layout precision, and code review mentorship that elevate velocity across teams.',
    deliverables: [
      'Core Web Vitals & Asset Pipeline Optimization',
      'Jest / React Testing Library Reliability Coverage',
      'Pixel-Accurate Responsive Execution Across Viewports',
    ],
  },
];
