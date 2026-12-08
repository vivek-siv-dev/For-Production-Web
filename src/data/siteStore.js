export const IMAGES = {
  hero: '/images/hero-cctv.jpg',
  camera: '/images/camera.jpg',
  network: '/images/network.jpg',
  office: '/images/office.jpg',
  home: '/images/home.jpg',
  retail: '/images/retail.jpg',
  healthcare: '/images/healthcare.jpg',
  campus: '/images/campus.jpg',
  warehouse: '/images/warehouse.jpg',
};

export const IMAGE_PRESETS = [
  { label: 'Corporate Tower CCTV', src: IMAGES.hero },
  { label: '4K AI Dome Camera', src: IMAGES.camera },
  { label: 'Enterprise Network Rack', src: IMAGES.network },
  { label: 'Executive Office Access', src: IMAGES.office },
  { label: 'Luxury Villa Perimeter', src: IMAGES.home },
  { label: 'Flagship Retail Showroom', src: IMAGES.retail },
  { label: 'Healthcare Facility', src: IMAGES.healthcare },
  { label: 'University Campus', src: IMAGES.campus },
  { label: 'Automated Warehouse', src: IMAGES.warehouse },
];

export const DEFAULT_CONTACT = {
  phoneDisplay: '+91 8156 100 100',
  phoneDigits: '918156100100',
  email: 'info@landmarkresidential.com',
  location: 'Kozhikode, Kerala',
};

export const DEFAULT_SOLUTIONS = [
  {
    no: '01',
    title: 'CCTV surveillance',
    text: '4K & IP camera systems engineered for low-light clarity, smart motion alerts and dependable recording.',
    icon: 'camera',
    label: 'VISIBILITY',
    enabled: true,
  },
  {
    no: '02',
    title: 'IP networking',
    text: 'High-throughput wired and wireless networks that keep cameras, workstations and cloud tools connected.',
    icon: 'network',
    label: 'CONNECTIVITY',
    enabled: true,
  },
  {
    no: '03',
    title: 'Access control',
    text: 'Biometric, RFID and mobile-credential entry management for staff, visitors and sensitive zones.',
    icon: 'access',
    label: 'CONTROL',
    enabled: true,
  },
  {
    no: '04',
    title: 'Video door phones',
    text: 'HD intercoms to verify and speak with visitors remotely before granting gate or door access.',
    icon: 'door',
    label: 'CONVENIENCE',
    enabled: true,
  },
  {
    no: '05',
    title: 'Structured cabling',
    text: 'Certified Cat6a and fiber-optic backbones organized for clean scalability and minimal downtime.',
    icon: 'cable',
    label: 'FOUNDATION',
    enabled: true,
  },
  {
    no: '06',
    title: 'IT infrastructure',
    text: 'Server racks, managed PoE switching, UPS backup and monitoring systems built for 24/7 operation.',
    icon: 'server',
    label: 'INFRASTRUCTURE',
    enabled: true,
  },
];

export const DEFAULT_PROJECTS = [
  {
    id: 'showcase-1',
    title: 'Corporate Tower Surveillance & Access',
    category: '4K IP CCTV · Biometric Entry',
    image_src: IMAGES.hero,
    image_alt: 'Modern corporate glass building with dome CCTV surveillance',
    featured: true,
  },
  {
    id: 'showcase-2',
    title: 'Enterprise Core Switching & Fiber Rack',
    category: 'Structured Cabling · 10G Backbone',
    image_src: IMAGES.network,
    image_alt: 'Enterprise network rack and structured patch cabling',
    featured: true,
  },
  {
    id: 'showcase-3',
    title: 'Executive Lobby Smart Turnstiles',
    category: 'Access Control · Visitor Management',
    image_src: IMAGES.office,
    image_alt: 'Corporate office lobby with illuminated glass access control',
    featured: true,
  },
  {
    id: 'showcase-4',
    title: 'Contemporary Villa Smart Perimeter',
    category: 'Video Door Phone · Night Vision',
    image_src: IMAGES.home,
    image_alt: 'Twilight luxury residence entrance with smart intercom',
    featured: true,
  },
  {
    id: 'showcase-5',
    title: 'Flagship Showroom Monitoring',
    category: 'Retail Analytics · Discrete Domes',
    image_src: IMAGES.retail,
    image_alt: 'Minimalist luxury retail showroom interior',
    featured: true,
  },
  {
    id: 'showcase-6',
    title: 'Automated Logistics Bay Coverage',
    category: 'Industrial CCTV · Perimeter Mesh',
    image_src: IMAGES.warehouse,
    image_alt: 'Industrial warehouse and loading bay monitoring',
    featured: true,
  },
];

export const DEFAULT_ENQUIRIES = [
  {
    id: 'enq-101',
    name: 'Arjun Menon',
    email: 'arjun.menon@calicutech.in',
    phone: '+91 98470 21450',
    topic: 'CCTV Surveillance',
    message: 'Need 16-channel 4K PoE CCTV setup and NVR rack for our 3-floor office in Kozhikode.',
    status: 'new',
    createdAt: '2026-12-08T09:15:00Z',
    source: 'Website Form',
  },
  {
    id: 'enq-102',
    name: 'Fathima N.',
    email: 'admin@malabarcare.org',
    phone: '+91 97450 88210',
    topic: 'Access Control',
    message: 'Looking for biometric + RFID door access across 6 clinic rooms and pharmacy storage.',
    status: 'in_progress',
    createdAt: '2026-12-07T16:40:00Z',
    source: 'Website Form',
  },
  {
    id: 'enq-103',
    name: 'Rohan Kurian',
    email: 'rohan@hiliteresidences.com',
    phone: '+91 94460 11904',
    topic: 'Video Door Phones',
    message: 'Site survey requested for villa video intercom and perimeter night-vision cameras.',
    status: 'resolved',
    createdAt: '2026-12-06T11:20:00Z',
    source: 'Website Form',
  },
];

const SITE_KEY = 'landmark-site-config-v1';
const ENQUIRIES_KEY = 'landmark-enquiries-v1';
const AUTH_KEY = 'landmark-admin-auth-v1';
const PASSCODE_KEY = 'landmark-admin-passcode-v1';

export function getDefaultSiteConfig() {
  return {
    contact: { ...DEFAULT_CONTACT },
    solutions: DEFAULT_SOLUTIONS.map((s) => ({ ...s })),
    projects: DEFAULT_PROJECTS.map((p) => ({ ...p })),
  };
}

export function loadSiteConfig() {
  try {
    const raw = localStorage.getItem(SITE_KEY);
    if (!raw) return getDefaultSiteConfig();
    const parsed = JSON.parse(raw);
    return {
      contact: { ...DEFAULT_CONTACT, ...(parsed.contact || {}) },
      solutions: Array.isArray(parsed.solutions) && parsed.solutions.length ? parsed.solutions : DEFAULT_SOLUTIONS,
      projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_PROJECTS,
    };
  } catch {
    return getDefaultSiteConfig();
  }
}

export function saveSiteConfig(config) {
  try {
    localStorage.setItem(SITE_KEY, JSON.stringify(config));
  } catch {
    /* ignore storage quota errors */
  }
  return config;
}

export function resetSiteConfig() {
  const fresh = getDefaultSiteConfig();
  saveSiteConfig(fresh);
  return fresh;
}

export function loadEnquiries() {
  try {
    const raw = localStorage.getItem(ENQUIRIES_KEY);
    if (!raw) return DEFAULT_ENQUIRIES.map((e) => ({ ...e }));
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_ENQUIRIES;
  } catch {
    return DEFAULT_ENQUIRIES.map((e) => ({ ...e }));
  }
}

export function saveEnquiries(list) {
  try {
    localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
  return list;
}

export function appendEnquiry(entry) {
  const current = loadEnquiries();
  const next = [
    {
      id: `enq-${Date.now()}`,
      name: entry.name || 'Visitor',
      email: entry.email || '',
      phone: entry.phone || '',
      topic: entry.topic || 'General Enquiry',
      message: entry.message || '',
      status: 'new',
      createdAt: new Date().toISOString(),
      source: entry.source || 'Website Form',
    },
    ...current,
  ];
  saveEnquiries(next);
  return next;
}

export function getAdminPasscode() {
  try {
    return localStorage.getItem(PASSCODE_KEY) || 'landmark2026';
  } catch {
    return 'landmark2026';
  }
}

export function setAdminPasscode(code) {
  try {
    localStorage.setItem(PASSCODE_KEY, code);
  } catch {
    /* ignore */
  }
}

export function isAdminAuthenticated() {
  try {
    return sessionStorage.getItem(AUTH_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAdminAuthenticated(authed) {
  try {
    if (authed) sessionStorage.setItem(AUTH_KEY, '1');
    else sessionStorage.removeItem(AUTH_KEY);
  } catch {
    /* ignore */
  }
}
