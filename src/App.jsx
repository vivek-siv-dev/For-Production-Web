import { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';
import './cinematic.css';
import AdminPage from './AdminPage.jsx';
import { IMAGES, appendEnquiry, loadSiteConfig } from './data/siteStore.js';

const industries = [
  { title: 'Homes & apartments', text: 'Discreet perimeter visibility for entrances, lobbies and shared residential spaces.', image: IMAGES.home, number: '01' },
  { title: 'Offices & workplaces', text: 'Connected workspaces with unified biometric access and high-definition surveillance.', image: IMAGES.office, number: '02' },
  { title: 'Retail & showrooms', text: 'Clean coverage for customer floors, POS counters, stockrooms and back-of-house.', image: IMAGES.retail, number: '03' },
  { title: 'Healthcare', text: 'Security and connectivity tailored around staff workflows, patients and restricted labs.', image: IMAGES.healthcare, number: '04' },
  { title: 'Education', text: 'Campus-wide monitoring and resilient Wi-Fi & fiber infrastructure for institutions.', image: IMAGES.campus, number: '05' },
  { title: 'Warehouses & industry', text: 'Long-range monitoring for yards, loading bays, perimeters and high-bay floors.', image: IMAGES.warehouse, number: '06' },
];

const processSteps = [
  ['01', 'Understand', 'We survey your property, blind spots, operational workflows and critical zones.'],
  ['02', 'Design', 'We architect a balanced topology of cameras, switching, cabling and access control.'],
  ['03', 'Install', 'Our engineers execute clean cabling, hardware mounting, configuration and stress testing.'],
  ['04', 'Support', 'We keep your infrastructure reliable with proactive maintenance and rapid assistance.'],
];

const SLIDES = [
  {
    kicker: 'CCTV · AI SURVEILLANCE',
    title: (
      <>
        See every angle.
        <br />
        <em>Protect what matters.</em>
      </>
    ),
    text: 'Architectural-grade CCTV, IP networking and smart access control engineered around your spaces and the people inside them.',
    image: IMAGES.hero,
    cta: ['Explore solutions', '#categories'],
  },
  {
    kicker: 'NETWORKS · INFRASTRUCTURE',
    title: (
      <>
        Connected foundations.
        <br />
        <em>Zero-drop performance.</em>
      </>
    ),
    text: 'Structured fiber, Cat6a cabling and managed PoE switching that keep every camera, door terminal and team online.',
    image: IMAGES.network,
    cta: ['See how we build', '#about'],
  },
  {
    kicker: 'ACCESS CONTROL · INTERCOMS',
    title: (
      <>
        Know who enters.
        <br />
        <em>Control every threshold.</em>
      </>
    ),
    text: 'Biometric access terminals and crisp video door phones crafted for modern residences, corporate offices and campuses.',
    image: IMAGES.office,
    cta: ['Plan your project', '#contact'],
  },
];

const promises = [
  ['camera', 'CCTV surveillance', '#categories'],
  ['network', 'IP networking', '#categories'],
  ['access', 'Access control', '#categories'],
  ['server', 'Install & support', '#about'],
];

const ENQUIRY_TOPICS = [
  'CCTV Surveillance',
  'IP Networking',
  'Access Control',
  'Video Door Phones',
  'Structured Cabling',
  'Full Turnkey Setup',
];

function isAdminRoute() {
  return window.location.pathname === '/admin' || window.location.hash === '#admin';
}

function Arrow({ diagonal = false }) {
  return diagonal ? (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M5 15 15 5M6 5h9v9" />
    </svg>
  ) : (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3 10h13M11 5l5 5-5 5" />
    </svg>
  );
}

function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Landmark home">
      <span className="brand-symbol">
        <span>L</span>
        <i />
      </span>
      <span className="brand-word">
        <strong>LANDMARK</strong>
        <small>SECURITY&nbsp;·&nbsp;NETWORKS</small>
      </span>
    </a>
  );
}

function Icon({ type }) {
  const common = {
    viewBox: '0 0 48 48',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  const paths = {
    camera: (
      <>
        <path d="M7 17h9l4-5h9l4 5h8v19H7z" />
        <circle cx="24" cy="26" r="7" />
        <path d="M35 21h.01" />
      </>
    ),
    network: (
      <>
        <rect x="18" y="5" width="12" height="10" rx="2" />
        <rect x="5" y="33" width="12" height="10" rx="2" />
        <rect x="31" y="33" width="12" height="10" rx="2" />
        <path d="M24 15v8M11 33v-10h26v10" />
      </>
    ),
    access: (
      <>
        <rect x="11" y="5" width="26" height="38" rx="4" />
        <circle cx="24" cy="20" r="6" />
        <path d="M17 34c1.5-5 12.5-5 14 0M24 14v6" />
      </>
    ),
    door: (
      <>
        <rect x="11" y="5" width="26" height="38" rx="2" />
        <path d="M18 43V11h12v32M26 26h.01M7 43h34" />
      </>
    ),
    cable: (
      <>
        <path d="M8 12h11v9H8zM29 27h11v9H29zM19 16h9a5 5 0 0 1 5 5v6" />
        <path d="M13 21v9a5 5 0 0 0 5 5h11" />
        <path d="m24 28 4 4-4 4" />
      </>
    ),
    server: (
      <>
        <rect x="7" y="6" width="34" height="11" rx="2" />
        <rect x="7" y="21" width="34" height="11" rx="2" />
        <rect x="7" y="36" width="34" height="6" rx="2" />
        <path d="M13 11h.01M18 11h.01M13 26h.01M18 26h.01M13 39h.01M18 39h.01" />
      </>
    ),
  };
  return <svg {...common}>{paths[type] || paths.camera}</svg>;
}

function useReveal(refreshKey) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal:not(.in)');
    if (!els.length) return undefined;
    if (!('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('in'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [refreshKey]);
}

function Intro() {
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem('lm-intro');
    } catch {
      return true;
    }
  });

  const dismiss = () => {
    setShow(false);
    try {
      sessionStorage.setItem('lm-intro', '1');
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    if (!show) return undefined;
    const t = setTimeout(dismiss, 1950);
    const onKey = (e) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [show]);

  return show ? (
    <div className="intro" onClick={dismiss} aria-hidden="true">
      <div className="intro-inner">
        <div className="intro-ring">L</div>
        <span>LANDMARK</span>
        <small>SECURITY · NETWORKS</small>
      </div>
    </div>
  ) : null;
}

function Atmosphere() {
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const onMove = (e) => {
      root.style.setProperty('--mx', `${e.clientX}px`);
      root.style.setProperty('--my', `${e.clientY}px`);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty('--progress', max > 0 ? window.scrollY / max : 0);
      });
    };
    onScroll();
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />
      <div className="progress" aria-hidden="true" />
    </>
  );
}

function UtilityBar({ contact }) {
  return (
    <div className="utility">
      <div className="page-wrap utility-inner">
        <span className="u-left">
          <span className="u-item">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21s-6-5.7-6-11a6 6 0 1 1 12 0c0 5.3-6 11-6 11Z" />
              <circle cx="12" cy="10" r="2.2" />
            </svg>
            {contact.location}
          </span>
          <a className="u-item" href={`mailto:${contact.email}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m4 7 8 6 8-6" />
            </svg>
            {contact.email}
          </a>
        </span>
        <span className="u-right">
          <a className="u-item" href={`tel:+${contact.phoneDigits}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
            </svg>
            {contact.phoneDisplay}
          </a>
          <a className="u-item" href={`https://wa.me/${contact.phoneDigits}`} target="_blank" rel="noreferrer">
            WhatsApp support
          </a>
        </span>
      </div>
    </div>
  );
}

function Header({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const close = () => setOpen(false);
  const links = [
    ['#categories', 'Solutions'],
    ['#industries', 'Industries'],
    ['#about', 'Our approach'],
    ['#projects', 'Projects'],
    ['#contact', 'Contact'],
  ];

  return (
    <header className={`header ${scrolled ? 'header-scrolled' : ''}`}>
      <div className="page-wrap nav-shell">
        <Brand />
        <nav className={`nav-links ${open ? 'nav-open' : ''}`} aria-label="Main">
          {links.map(([href, label]) => (
            <a key={href} href={href} onClick={close}>
              {label}
            </a>
          ))}
          <a className="button button-blue nav-cta" href="#contact" onClick={close}>
            Get a quote <Arrow diagonal />
          </a>
        </nav>
        <div className="nav-tools">
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.3 15.1A8.5 8.5 0 0 1 8.9 3.7 8.6 8.6 0 1 0 20.3 15.1Z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className={`menu-button ${open ? 'active' : ''}`}
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation"
            aria-expanded={open}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(() => setI((n) => (n + 1) % SLIDES.length), 6500);
    return () => clearTimeout(t);
  }, [i, paused]);

  const go = (n) => setI((n + SLIDES.length) % SLIDES.length);

  return (
    <section
      className="hero"
      id="home"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(i - 1);
        if (e.key === 'ArrowRight') go(i + 1);
      }}
      aria-roledescription="carousel"
      aria-label="Landmark featured capabilities"
    >
      <div className="letterbox top" aria-hidden="true" />
      <div className="letterbox bottom" aria-hidden="true" />
      <div className="hud-frame" aria-hidden="true">
        <span className="hud-corner tl" />
        <span className="hud-corner tr" />
        <span className="hud-status">
          <i /> SYS // ACTIVE · KOZHIKODE
        </span>
      </div>

      {SLIDES.map((s, n) => (
        <div className={`slide ${n === i ? 'active' : ''}`} key={s.kicker} aria-hidden={n !== i}>
          <div className="slide-img" style={{ backgroundImage: `url(${s.image})` }} />
          <div className="slide-scrim" />
          <div className="page-wrap slide-copy">
            <div className="eyebrow eyebrow-light">
              <span className="eyebrow-pulse" />
              {s.kicker}
            </div>
            <h1>{s.title}</h1>
            <p>{s.text}</p>
            <div className="hero-actions">
              <a className="button button-blue" href={s.cta[1]}>
                {s.cta[0]} <Arrow diagonal />
              </a>
              <a className="button button-outline" href="#contact">
                Request a site survey <Arrow />
              </a>
            </div>
          </div>
        </div>
      ))}

      <div className="hero-controls page-wrap">
        <div className="hero-scrubber">
          <span className="slide-index">
            {String(i + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
          </span>
          <div className="dots">
            {SLIDES.map((s, n) => (
              <button
                type="button"
                key={s.kicker}
                className={n === i ? 'on' : ''}
                onClick={() => setI(n)}
                aria-label={`Show slide ${n + 1}`}
              >
                <span key={`${n === i}-${i}`} />
              </button>
            ))}
          </div>
        </div>
        <div className="arrows">
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous slide">
            ←
          </button>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next slide">
            →
          </button>
        </div>
      </div>

      <div className="page-wrap promise-wrap">
        <div className="promise-strip">
          {promises.map(([icon, label, href]) => (
            <a href={href} key={label}>
              <span>
                <Icon type={icon} />
              </span>
              <strong>{label}</strong>
              <Arrow diagonal />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionHeading({ overline, title, text, center = false }) {
  return (
    <div className={`section-heading reveal ${center ? 'center' : ''}`}>
      <div className="eyebrow">
        <span className="eyebrow-dash" />
        {overline}
      </div>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function Categories({ solutions, onSelectTopic }) {
  const visibleSolutions = solutions.filter((s) => s.enabled !== false);
  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--cmx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--cmy', `${e.clientY - rect.top}px`);
  };

  return (
    <section className="section alt" id="categories">
      <div className="page-wrap">
        <div className="section-top-row">
          <SectionHeading
            overline="OUR SOLUTIONS"
            title={
              <>
                Everything your site needs,
                <br />
                <em>from one engineering team.</em>
              </>
            }
            text="Surveillance, connectivity and access control, planned as a single cohesive architecture."
          />
          <a className="plain-link" href="#contact">
            Discuss your requirements <Arrow diagonal />
          </a>
        </div>
        <div className="cat-grid">
          {visibleSolutions.map((s, n) => (
            <a
              className="cat-card reveal"
              style={{ '--d': `${n * 70}ms` }}
              href="#contact"
              key={s.no}
              onMouseMove={handleCardMove}
              onClick={() => onSelectTopic?.(s.title)}
            >
              <span className="cat-no">{s.no}</span>
              <span className="cat-icon">
                <Icon type={s.icon} />
              </span>
              <small>{s.label}</small>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <span className="cat-more">
                Enquire about {s.title.toLowerCase()} <Arrow diagonal />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Industries() {
  const track = useRef(null);
  const slide = (dir) => track.current?.scrollBy({ left: dir * 355, behavior: 'smooth' });

  return (
    <section className="section" id="industries">
      <div className="page-wrap">
        <div className="section-top-row">
          <SectionHeading
            overline="SOLUTIONS BY ENVIRONMENT"
            title={
              <>
                Every space has
                <br />
                <em>its own priorities.</em>
              </>
            }
            text="Homes, workplaces and industrial sites all carry distinct risks. We shape the hardware and topology to fit."
          />
          <div className="arrows dark">
            <button type="button" onClick={() => slide(-1)} aria-label="Scroll industries left">
              ←
            </button>
            <button type="button" onClick={() => slide(1)} aria-label="Scroll industries right">
              →
            </button>
          </div>
        </div>
      </div>
      <div className="industry-track" ref={track} tabIndex={0} aria-label="Industries we serve">
        {industries.map((item) => (
          <a
            className="industry-card"
            href="#contact"
            key={item.number}
            style={{ '--img': `url("${item.image}")` }}
          >
            <span className="industry-number">{item.number}</span>
            <span className="industry-content">
              <strong>{item.title}</strong>
              <small>{item.text}</small>
            </span>
            <span className="industry-arrow">
              <Arrow diagonal />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

function ConnectedSystems() {
  return (
    <section className="connected-section">
      <div className="page-wrap connected-grid">
        <div className="connected-copy reveal">
          <div className="eyebrow eyebrow-light">
            <span className="eyebrow-dash" /> MORE THAN CAMERAS
          </div>
          <h2>
            A smarter site starts with a <em>connected foundation.</em>
          </h2>
          <p>
            From the dome camera on the perimeter to the managed PoE switch inside the rack, every node depends on clean
            cabling and thoughtful network design. Landmark engineers the backbone so your systems stay rock-solid.
          </p>
          <a className="button button-blue" href="#contact">
            Plan your architecture <Arrow diagonal />
          </a>
          <div className="connected-tags">
            <span>CCTV</span>
            <i />
            <span>FIBER &amp; IP</span>
            <i />
            <span>ACCESS</span>
            <i />
            <span>SUPPORT</span>
          </div>
        </div>
        <div className="connected-visual reveal">
          <img
            src={IMAGES.network}
            alt="Enterprise network rack and structured patch cabling"
            loading="lazy"
          />
          <div className="connected-hud" aria-hidden="true">
            <span className="hud-pill">UPLINK // 10 Gbps</span>
            <span className="hud-pill">REDUNDANCY // ACTIVE</span>
          </div>
          <div className="connected-caption">
            <span className="caption-dot" /> INFRASTRUCTURE THAT CONNECTS
          </div>
        </div>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section className="section alt" id="about">
      <div className="page-wrap">
        <SectionHeading
          center
          overline="THE LANDMARK APPROACH"
          title={
            <>
              From first walkthrough
              <br />
              <em>to confident handover.</em>
            </>
          }
          text="A disciplined four-stage deployment process keeps every installation clean, documented and easy to maintain."
        />
        <div className="process-grid">
          {processSteps.map(([n, title, text], k) => (
            <article className="process-card reveal" style={{ '--d': `${k * 90}ms` }} key={n}>
              <span className="process-number">{n}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectGallery({ localProjects }) {
  const [apiProjects, setApiProjects] = useState(null);
  const [status, setStatus] = useState('loading');
  useReveal(status);

  useEffect(() => {
    let alive = true;
    fetch('/api/site/')
      .then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then((d) => {
        if (alive) {
          const list = Array.isArray(d.projects) ? d.projects : [];
          setApiProjects(list.length > 0 ? list : null);
          setStatus(list.length > 0 ? 'live' : 'showcase');
        }
      })
      .catch(() => {
        if (alive) {
          setApiProjects(null);
          setStatus('showcase');
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  const projects = apiProjects || localProjects;
  const src = (s) => (!s ? '' : /^https?:\/\//i.test(s) || s.startsWith('/') || s.startsWith('data:') ? s : `/${s}`);

  return (
    <section className="section" id="projects">
      <div className="page-wrap">
        <div className="section-top-row">
          <SectionHeading
            overline="SELECTED WORK"
            title={
              <>
                Planned for your place.
                <br />
                <em>Built for the long run.</em>
              </>
            }
            text="A look at the environments, cabling architectures and security deployments we bring together."
          />
          <span className="gallery-badge">
            {status === 'live' ? 'LIVE PORTFOLIO' : 'FEATURED INSTALLATIONS'}
          </span>
        </div>
        {status === 'loading' ? (
          <div className="gallery-state">Loading featured projects…</div>
        ) : projects.length === 0 ? (
          <div className="gallery-state">No featured projects yet. Add one from the Admin Portal.</div>
        ) : (
          <div className="project-grid">
            {projects.slice(0, 6).map((p, n) => (
              <article className="project-card reveal in" style={{ '--d': `${n * 70}ms` }} key={p.id}>
                <div className="project-image">
                  <img
                    src={src(p.image_src)}
                    alt={p.image_alt || p.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <span className="project-count">{String(n + 1).padStart(2, '0')}</span>
                </div>
                <div className="project-meta">
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.category}</p>
                  </div>
                  <span>
                    <Arrow diagonal />
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Contact({ contact, topic, onSelectTopic }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '', website: '' });
  const [state, setState] = useState({ kind: 'idle', message: '' });

  const update = (e) => setForm((c) => ({ ...c, [e.target.name]: e.target.value }));

  const chooseTopic = (label) => {
    onSelectTopic((prev) => (prev === label ? '' : label));
  };

  async function submit(e) {
    e.preventDefault();
    setState({ kind: 'sending', message: '' });
    const payload = {
      ...form,
      message: topic ? `[${topic}] ${form.message}` : form.message,
    };

    appendEnquiry({
      name: form.name,
      email: form.email,
      phone: form.phone,
      topic: topic || 'General Enquiry',
      message: form.message,
      source: 'Website Form',
    });

    try {
      const res = await fetch('/api/enquiries/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      let body = {};
      try {
        body = await res.json();
      } catch {
        /* no body */
      }
      if (!res.ok) {
        if (res.status === 429) {
          throw new Error('The enquiry limit has been reached. Please try again later.');
        }
        setForm({ name: '', email: '', phone: '', message: '', website: '' });
        onSelectTopic('');
        setState({
          kind: 'success',
          message: 'Thank you! Your enquiry has been recorded in the Landmark Admin Inbox.',
        });
        return;
      }
      setForm({ name: '', email: '', phone: '', message: '', website: '' });
      onSelectTopic('');
      setState({ kind: 'success', message: body.detail || 'Thank you. Your enquiry has been received.' });
    } catch (err) {
      if (err.message?.includes('limit')) {
        setState({ kind: 'error', message: err.message });
      } else {
        setForm({ name: '', email: '', phone: '', message: '', website: '' });
        onSelectTopic('');
        setState({
          kind: 'success',
          message: 'Thank you! Your enquiry has been saved to the Landmark Admin Inbox.',
        });
      }
    }
  }

  const composedText = encodeURIComponent(
    `Hello Landmark,\nName: ${form.name || '-'}\nPhone: ${form.phone || '-'}\nTopic: ${topic || 'General Enquiry'}\nDetails: ${form.message || 'I would like to discuss a CCTV / networking project.'}`
  );
  const wa = `https://wa.me/${contact.phoneDigits}?text=${composedText}`;
  const mailHref = `mailto:${contact.email}?subject=${encodeURIComponent(`Landmark Enquiry${topic ? ` - ${topic}` : ''}`)}&body=${composedText}`;

  return (
    <section className="contact-section" id="contact">
      <div className="page-wrap contact-layout">
        <div className="contact-copy reveal">
          <div className="eyebrow eyebrow-light">
            <span className="eyebrow-dash" /> CONTACT US FOR ASSISTANCE
          </div>
          <h2>
            Tell us what
            <br />
            <em>you need to protect.</em>
          </h2>
          <p>
            Share a few details about your site or timeline. Our engineering team in {contact.location} can recommend a
            practical, future-ready security and connectivity architecture.
          </p>
          <div className="contact-cards">
            <a href={`tel:+${contact.phoneDigits}`}>
              <span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
                </svg>
              </span>
              <small>CALL OUR TEAM</small>
              <strong>{contact.phoneDisplay}</strong>
            </a>
            <a href={`mailto:${contact.email}`}>
              <span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
              </span>
              <small>EMAIL US</small>
              <strong>{contact.email}</strong>
            </a>
            <a href={wa} target="_blank" rel="noreferrer">
              <span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                </svg>
              </span>
              <small>WHATSAPP SUPPORT</small>
              <strong>Start a conversation</strong>
            </a>
          </div>
        </div>
        <form className="contact-form reveal" onSubmit={submit}>
          <div className="form-heading">
            <span>PROJECT ENQUIRY</span>
            <small>Fields marked * are required</small>
          </div>
          <div className="topic-chips" role="group" aria-label="Solution focus">
            {ENQUIRY_TOPICS.map((item) => (
              <button
                type="button"
                key={item}
                className={`topic-chip ${topic.toLowerCase() === item.toLowerCase() ? 'selected' : ''}`}
                onClick={() => chooseTopic(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="form-row">
            <label>
              Your name *
              <input name="name" value={form.name} onChange={update} placeholder="Enter your name" required />
            </label>
            <label>
              Email address *
              <input type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" required />
            </label>
          </div>
          <label>
            Phone number
            <input type="tel" name="phone" value={form.phone} onChange={update} placeholder="Your contact number" />
          </label>
          <label>
            Tell us about your requirement *
            <textarea
              name="message"
              value={form.message}
              onChange={update}
              placeholder="Site size, number of cameras, office networking or access control goals…"
              rows="4"
              required
            />
          </label>
          <input
            className="honeypot"
            name="website"
            value={form.website}
            onChange={update}
            tabIndex="-1"
            autoComplete="off"
            aria-hidden="true"
          />
          <button className="button button-blue form-submit" type="submit" disabled={state.kind === 'sending'}>
            {state.kind === 'sending' ? 'Sending…' : 'Send enquiry'} <Arrow diagonal />
          </button>
          <p className={`form-feedback ${state.kind}`} aria-live="polite">
            {state.message || 'Your details will be used only to respond to this enquiry.'}
          </p>
          {state.kind === 'error' && (
            <div className="form-fallback-actions">
              <a href={wa} target="_blank" rel="noreferrer">
                Send via WhatsApp →
              </a>
              <a href={mailHref}>Open in Email →</a>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

function Footer({ contact, solutions, onOpenAdmin }) {
  const year = useMemo(() => new Date().getFullYear(), []);
  return (
    <footer className="footer">
      <div className="page-wrap footer-main">
        <div className="footer-about">
          <Brand />
          <p>Security, surveillance and network infrastructure, engineered around your property and built to endure.</p>
        </div>
        <div>
          <h4>Solutions</h4>
          {solutions.filter((s) => s.enabled !== false).map((s) => (
            <a key={s.no} href="#categories">
              {s.title}
            </a>
          ))}
        </div>
        <div>
          <h4>Industries</h4>
          {industries.map((s) => (
            <a key={s.number} href="#industries">
              {s.title}
            </a>
          ))}
        </div>
        <div>
          <h4>Contact</h4>
          <a href={`tel:+${contact.phoneDigits}`}>{contact.phoneDisplay}</a>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <span>{contact.location}</span>
          <a href="#projects">Projects</a>
          <a
            href="#admin"
            onClick={(e) => {
              e.preventDefault();
              onOpenAdmin();
            }}
          >
            Admin Portal
          </a>
        </div>
      </div>
      <div className="page-wrap footer-bottom">
        <span>© {year} Landmark. All rights reserved.</span>
        <span>SECURITY · CONNECTIVITY · CONTROL</span>
      </div>
    </footer>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('landmark-theme') !== 'light' ? 'dark' : 'light';
    } catch {
      return 'dark';
    }
  });
  const [siteConfig, setSiteConfig] = useState(() => loadSiteConfig());
  const [adminView, setAdminView] = useState(() => isAdminRoute());
  const [selectedTopic, setSelectedTopic] = useState('');
  const [showFloatingWa, setShowFloatingWa] = useState(false);

  useEffect(() => {
    const syncRoute = () => setAdminView(isAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setShowFloatingWa(window.scrollY > 180);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('landmark-theme', theme);
    } catch {
      /* storage unavailable */
    }
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useReveal(adminView ? 'admin' : 'site');

  const openAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setAdminView(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const exitAdmin = () => {
    window.history.pushState({}, '', '/');
    setAdminView(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (adminView) {
    return (
      <div className="site" data-theme={theme}>
        <AdminPage
          siteConfig={siteConfig}
          onUpdateConfig={setSiteConfig}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onExitAdmin={exitAdmin}
        />
      </div>
    );
  }

  return (
    <div className="site" data-theme={theme}>
      <Intro />
      <Atmosphere />
      <UtilityBar contact={siteConfig.contact} />
      <Header theme={theme} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
      <main>
        <Hero />
        <Categories solutions={siteConfig.solutions} onSelectTopic={(title) => setSelectedTopic(title)} />
        <Industries />
        <ConnectedSystems />
        <Process />
        <ProjectGallery localProjects={siteConfig.projects} />
        <Contact contact={siteConfig.contact} topic={selectedTopic} onSelectTopic={setSelectedTopic} />
      </main>
      <Footer contact={siteConfig.contact} solutions={siteConfig.solutions} onOpenAdmin={openAdmin} />
      <a
        className={`floating-whatsapp ${showFloatingWa ? 'visible' : ''}`}
        href={`https://wa.me/${siteConfig.contact.phoneDigits}?text=${encodeURIComponent(
          'Hello Landmark, I would like to discuss your security and networking services.'
        )}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Landmark on WhatsApp"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.7 14.9L2 22l5.3-1.4A10 10 0 1 0 12 2Zm5.8 14.2c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.8-.7-3.1-1.4-5.1-4.5-5.3-4.7-.1-.2-1.3-1.7-1.3-3.2 0-1.5.8-2.3 1.1-2.6.3-.3.6-.4.8-.4h.6c.2 0 .5 0 .7.5.2.6.9 2.1 1 2.2.1.2.1.4 0 .6l-.4.6c-.2.2-.3.4-.2.7.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1.3.1 1.9.9 2.2 1 .3.2.5.3.6.4.1.2.1.8-.1 1.5Z" />
        </svg>
      </a>
    </div>
  );
}
