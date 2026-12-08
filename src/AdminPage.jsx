import { useState } from 'react';
import './admin.css';
import {
  IMAGE_PRESETS,
  getAdminPasscode,
  isAdminAuthenticated,
  loadEnquiries,
  resetSiteConfig,
  saveEnquiries,
  saveSiteConfig,
  setAdminAuthenticated,
  setAdminPasscode,
} from './data/siteStore';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'projects', label: 'Projects' },
  { id: 'enquiries', label: 'Enquiries' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'settings', label: 'Site Settings' },
];

function TabIcon({ id }) {
  const common = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  if (id === 'overview') return <svg {...common}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></svg>;
  if (id === 'projects') return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-6 6-3-3-4 4" /></svg>;
  if (id === 'enquiries') return <svg {...common}><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /></svg>;
  if (id === 'solutions') return <svg {...common}><path d="M12 2 2 7l10 5 10-5-10-5ZM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>;
  return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.78 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" /></svg>;
}

export default function AdminPage({ siteConfig, onUpdateConfig, theme, onToggleTheme, onExitAdmin }) {
  const [authed, setAuthed] = useState(() => isAdminAuthenticated());
  const [loginForm, setLoginForm] = useState({ username: '', passcode: '' });
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [enquiries, setEnquiries] = useState(() => loadEnquiries());
  const [enqFilter, setEnqFilter] = useState('all');
  const [toast, setToast] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [projectDraft, setProjectDraft] = useState({
    title: '',
    category: '',
    image_src: IMAGE_PRESETS[0].src,
    image_alt: '',
  });
  const [showProjectForm, setShowProjectForm] = useState(false);

  const [contactDraft, setContactDraft] = useState(siteConfig.contact);
  const [newPasscode, setNewPasscode] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2800);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const expected = getAdminPasscode();
    if (loginForm.username.trim().toLowerCase() === 'admin' && loginForm.passcode === expected) {
      setAdminAuthenticated(true);
      setAuthed(true);
      setLoginError('');
    } else {
      setLoginError('Invalid username or passcode. Try admin / ' + expected);
    }
  };

  const handleLogout = () => {
    setAdminAuthenticated(false);
    setAuthed(false);
  };

  const openAddProject = () => {
    setEditingId(null);
    setProjectDraft({ title: '', category: '', image_src: IMAGE_PRESETS[0].src, image_alt: '' });
    setShowProjectForm(true);
  };

  const openEditProject = (p) => {
    setEditingId(p.id);
    setProjectDraft({
      title: p.title,
      category: p.category,
      image_src: p.image_src,
      image_alt: p.image_alt || '',
    });
    setShowProjectForm(true);
  };

  const saveProject = (e) => {
    e.preventDefault();
    if (!projectDraft.title.trim()) return;
    const nextProjects = editingId
      ? siteConfig.projects.map((p) => (p.id === editingId ? { ...p, ...projectDraft } : p))
      : [
          {
            id: `proj-${Date.now()}`,
            ...projectDraft,
            image_alt: projectDraft.image_alt || projectDraft.title,
            featured: true,
          },
          ...siteConfig.projects,
        ];
    const nextConfig = saveSiteConfig({ ...siteConfig, projects: nextProjects });
    onUpdateConfig(nextConfig);
    setShowProjectForm(false);
    notify(editingId ? 'Project updated on live site.' : 'New project published to live site.');
  };

  const deleteProject = (id) => {
    const nextProjects = siteConfig.projects.filter((p) => p.id !== id);
    const nextConfig = saveSiteConfig({ ...siteConfig, projects: nextProjects });
    onUpdateConfig(nextConfig);
    notify('Project removed.');
  };

  const updateEnquiryStatus = (id, status) => {
    const next = enquiries.map((item) => (item.id === id ? { ...item, status } : item));
    setEnquiries(saveEnquiries(next));
    notify(`Enquiry marked as ${status.replace('_', ' ')}.`);
  };

  const deleteEnquiry = (id) => {
    const next = enquiries.filter((item) => item.id !== id);
    setEnquiries(saveEnquiries(next));
    notify('Enquiry deleted.');
  };

  const updateSolution = (no, field, value) => {
    const nextSolutions = siteConfig.solutions.map((s) => (s.no === no ? { ...s, [field]: value } : s));
    const nextConfig = saveSiteConfig({ ...siteConfig, solutions: nextSolutions });
    onUpdateConfig(nextConfig);
  };

  const saveContactSettings = (e) => {
    e.preventDefault();
    const digits = contactDraft.phoneDisplay.replace(/\D/g, '') || contactDraft.phoneDigits;
    const nextConfig = saveSiteConfig({
      ...siteConfig,
      contact: { ...contactDraft, phoneDigits: digits },
    });
    onUpdateConfig(nextConfig);
    if (newPasscode.trim().length >= 4) {
      setAdminPasscode(newPasscode.trim());
      setNewPasscode('');
      notify('Site settings & admin passcode updated.');
    } else {
      notify('Site contact settings saved.');
    }
  };

  const handleResetDefaults = () => {
    const fresh = resetSiteConfig();
    onUpdateConfig(fresh);
    setContactDraft(fresh.contact);
    notify('Restored default site content.');
  };

  if (!authed) {
    return (
      <div className="admin-login-wrap" data-theme={theme}>
        <form className="admin-login-card" onSubmit={handleLogin}>
          <div className="brand">
            <span className="brand-symbol">
              <span>L</span>
              <i />
            </span>
            <span className="brand-word">
              <strong>LANDMARK</strong>
              <small>ADMIN&nbsp;CONSOLE</small>
            </span>
          </div>
          <div>
            <div className="eyebrow">
              <span className="eyebrow-pulse" /> SECURE PORTAL
            </div>
            <h1>Sign in to Admin</h1>
            <p>Manage featured installations, customer enquiries, solutions, and site details.</p>
          </div>
          <div className="admin-demo-box">
            <span>
              Demo: <code>admin</code> / <code>{getAdminPasscode()}</code>
            </span>
            <button
              type="button"
              onClick={() => setLoginForm({ username: 'admin', passcode: getAdminPasscode() })}
            >
              Auto-fill
            </button>
          </div>
          <label className="admin-field">
            Username
            <input
              value={loginForm.username}
              onChange={(e) => setLoginForm((c) => ({ ...c, username: e.target.value }))}
              placeholder="admin"
              required
            />
          </label>
          <label className="admin-field">
            Passcode
            <input
              type="password"
              value={loginForm.passcode}
              onChange={(e) => setLoginForm((c) => ({ ...c, passcode: e.target.value }))}
              placeholder="Enter passcode"
              required
            />
          </label>
          {loginError && <p className="form-feedback error">{loginError}</p>}
          <button className="button button-blue form-submit" type="submit">
            Access Command Center
          </button>
          <button type="button" className="admin-ghost-btn" onClick={onExitAdmin}>
            ← Return to public website
          </button>
        </form>
      </div>
    );
  }

  const newEnqCount = enquiries.filter((e) => e.status === 'new').length;
  const filteredEnquiries = enquiries.filter((e) => (enqFilter === 'all' ? true : e.status === enqFilter));
  const enabledSolutions = siteConfig.solutions.filter((s) => s.enabled !== false).length;

  return (
    <div className="admin-shell" data-theme={theme}>
      <div
        className={`admin-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-top">
          <div className="brand">
            <span className="brand-symbol">
              <span>L</span>
              <i />
            </span>
            <span className="brand-word">
              <strong>LANDMARK</strong>
              <small>ADMIN&nbsp;CONSOLE</small>
            </span>
          </div>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin menu"
          >
            ×
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          {TABS.map((item) => (
            <button
              type="button"
              key={item.id}
              className={tab === item.id ? 'active' : ''}
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
              }}
            >
              <span className="admin-nav-left">
                <TabIcon id={item.id} />
                {item.label}
              </span>
              {item.id === 'enquiries' && newEnqCount > 0 && <span className="admin-badge">{newEnqCount}</span>}
              {item.id === 'projects' && <span className="admin-badge">{siteConfig.projects.length}</span>}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <button type="button" className="admin-ghost-btn" onClick={onExitAdmin}>
            ← View live website
          </button>
          <button type="button" className="admin-ghost-btn danger" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-title">
            <div className="eyebrow">
              <span className="eyebrow-pulse" /> CONSOLE // ONLINE
            </div>
            <h1>{TABS.find((t) => t.id === tab)?.label}</h1>
          </div>
          <div className="admin-topbar-tools">
            <button
              type="button"
              className="admin-ghost-btn admin-mobile-toggle"
              onClick={() => setSidebarOpen((v) => !v)}
            >
              {sidebarOpen ? 'Close menu' : 'Menu'}
            </button>
            <button
              type="button"
              className="theme-toggle"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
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
            <button type="button" className="button button-blue nav-cta" onClick={onExitAdmin}>
              Live Site ↗
            </button>
          </div>
        </header>

        {tab === 'overview' && (
          <>
            <section className="kpi-grid">
              <div className="kpi-card">
                <small>FEATURED PROJECTS</small>
                <strong>{siteConfig.projects.length}</strong>
                <span>Synced to Selected Work</span>
              </div>
              <div className="kpi-card">
                <small>NEW ENQUIRIES</small>
                <strong>{newEnqCount}</strong>
                <span>{enquiries.length} total in inbox</span>
              </div>
              <div className="kpi-card">
                <small>ACTIVE SOLUTIONS</small>
                <strong>{enabledSolutions}</strong>
                <span>Out of {siteConfig.solutions.length} services</span>
              </div>
              <div className="kpi-card">
                <small>PRIMARY LOCATION</small>
                <strong style={{ fontSize: '1.35rem' }}>{siteConfig.contact.location}</strong>
                <span>{siteConfig.contact.phoneDisplay}</span>
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-head">
                <div>
                  <h2>Recent Enquiries</h2>
                  <p>Latest leads submitted from the public contact console.</p>
                </div>
                <button type="button" className="admin-ghost-btn" onClick={() => setTab('enquiries')}>
                  Open full inbox →
                </button>
              </div>
              <div className="enquiry-list">
                {enquiries.slice(0, 3).map((enq) => (
                  <article className="enquiry-card" key={enq.id}>
                    <div className="enquiry-top">
                      <div>
                        <strong>{enq.name}</strong>
                        <div className="enquiry-meta">
                          <span>{enq.topic}</span>
                          <span>{enq.email}</span>
                          {enq.phone && <span>{enq.phone}</span>}
                        </div>
                      </div>
                      <span className={`status-badge ${enq.status}`}>{enq.status.replace('_', ' ')}</span>
                    </div>
                    <p className="enquiry-message">{enq.message}</p>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}

        {tab === 'projects' && (
          <>
            {showProjectForm && (
              <section className="admin-panel">
                <div className="admin-panel-head">
                  <div>
                    <h2>{editingId ? 'Edit Project' : 'Add Featured Project'}</h2>
                    <p>Changes update the Selected Work gallery on the public website immediately.</p>
                  </div>
                  <button type="button" className="admin-ghost-btn" onClick={() => setShowProjectForm(false)}>
                    Cancel
                  </button>
                </div>
                <form className="admin-form-grid" onSubmit={saveProject}>
                  <label className="admin-field">
                    Project title *
                    <input
                      value={projectDraft.title}
                      onChange={(e) => setProjectDraft((c) => ({ ...c, title: e.target.value }))}
                      placeholder="e.g. Hilite Tech Park Surveillance"
                      required
                    />
                  </label>
                  <label className="admin-field">
                    Category / Scope *
                    <input
                      value={projectDraft.category}
                      onChange={(e) => setProjectDraft((c) => ({ ...c, category: e.target.value }))}
                      placeholder="e.g. 4K IP CCTV · Fiber Backbone"
                      required
                    />
                  </label>
                  <div className="admin-field full">
                    <span>Choose built-in visual preset</span>
                    <div className="preset-strip">
                      {IMAGE_PRESETS.map((preset) => (
                        <button
                          type="button"
                          key={preset.src}
                          className={`preset-pill ${projectDraft.image_src === preset.src ? 'active' : ''}`}
                          onClick={() => setProjectDraft((c) => ({ ...c, image_src: preset.src }))}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="admin-field">
                    Image URL or path
                    <input
                      value={projectDraft.image_src}
                      onChange={(e) => setProjectDraft((c) => ({ ...c, image_src: e.target.value }))}
                      placeholder="/images/hero-cctv.jpg"
                      required
                    />
                  </label>
                  <label className="admin-field">
                    Alt description
                    <input
                      value={projectDraft.image_alt}
                      onChange={(e) => setProjectDraft((c) => ({ ...c, image_alt: e.target.value }))}
                      placeholder="Describe the installation photo"
                    />
                  </label>
                  <div className="admin-field full" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button className="button button-blue" type="submit">
                      {editingId ? 'Save Changes' : 'Publish Project'}
                    </button>
                  </div>
                </form>
              </section>
            )}

            <section className="admin-panel">
              <div className="admin-panel-head">
                <div>
                  <h2>Featured Installations ({siteConfig.projects.length})</h2>
                  <p>Manage the portfolio cards displayed under Selected Work.</p>
                </div>
                <button type="button" className="button button-blue nav-cta" onClick={openAddProject}>
                  + Add Project
                </button>
              </div>
              <div className="admin-project-grid">
                {siteConfig.projects.map((p) => (
                  <article className="admin-project-card" key={p.id}>
                    <div className="admin-project-thumb">
                      <img src={p.image_src} alt={p.image_alt || p.title} />
                    </div>
                    <div className="admin-project-body">
                      <h3>{p.title}</h3>
                      <p>{p.category}</p>
                      <div className="admin-project-actions">
                        <button type="button" onClick={() => openEditProject(p)}>
                          Edit
                        </button>
                        <button type="button" className="delete" onClick={() => deleteProject(p.id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}

        {tab === 'enquiries' && (
          <section className="admin-panel">
            <div className="admin-panel-head">
              <div>
                <h2>Enquiries Inbox ({filteredEnquiries.length})</h2>
                <p>Track incoming quote requests and reply directly via WhatsApp or Email.</p>
              </div>
              <div className="filter-pills">
                {[
                  ['all', 'All'],
                  ['new', 'New'],
                  ['in_progress', 'In Progress'],
                  ['resolved', 'Resolved'],
                ].map(([val, label]) => (
                  <button
                    type="button"
                    key={val}
                    className={enqFilter === val ? 'active' : ''}
                    onClick={() => setEnqFilter(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="gallery-state">No enquiries match the selected filter.</div>
            ) : (
              <div className="enquiry-list">
                {filteredEnquiries.map((enq) => {
                  const waDigits = (enq.phone || '').replace(/\D/g, '') || siteConfig.contact.phoneDigits;
                  return (
                    <article className="enquiry-card" key={enq.id}>
                      <div className="enquiry-top">
                        <div>
                          <strong>{enq.name}</strong>
                          <div className="enquiry-meta">
                            <span>Topic: {enq.topic}</span>
                            <span>{enq.email}</span>
                            {enq.phone && <span>{enq.phone}</span>}
                            <span>{new Date(enq.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <span className={`status-badge ${enq.status}`}>{enq.status.replace('_', ' ')}</span>
                      </div>
                      <p className="enquiry-message">{enq.message}</p>
                      <div className="enquiry-controls">
                        <div className="enquiry-controls-group">
                          <select
                            aria-label={`Update status for ${enq.name}`}
                            value={enq.status}
                            onChange={(e) => updateEnquiryStatus(enq.id, e.target.value)}
                          >
                            <option value="new">New</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                          </select>
                          <a href={`mailto:${enq.email}?subject=${encodeURIComponent(`Re: Landmark Enquiry (${enq.topic})`)}`}>
                            Reply Email
                          </a>
                          <a
                            href={`https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello ${enq.name}, thank you for contacting Landmark regarding ${enq.topic}.`)}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            WhatsApp
                          </a>
                        </div>
                        <button type="button" onClick={() => deleteEnquiry(enq.id)}>
                          Delete
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {tab === 'solutions' && (
          <section className="admin-panel">
            <div className="admin-panel-head">
              <div>
                <h2>Solutions &amp; Services</h2>
                <p>Edit titles, descriptions, or toggle visibility of solution cards on the homepage.</p>
              </div>
              <button
                type="button"
                className="admin-ghost-btn"
                onClick={() => notify('All solution edits are automatically saved.')}
              >
                Auto-saved
              </button>
            </div>
            <div className="solutions-admin-list">
              {siteConfig.solutions.map((s) => (
                <div className="solution-admin-card" key={s.no}>
                  <div className="solution-admin-head">
                    <span>
                      #{s.no} · {s.label}
                    </span>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.82rem' }}>
                      <input
                        type="checkbox"
                        checked={s.enabled !== false}
                        onChange={(e) => updateSolution(s.no, 'enabled', e.target.checked)}
                      />
                      Visible
                    </label>
                  </div>
                  <label className="admin-field">
                    Title
                    <input
                      value={s.title}
                      onChange={(e) => updateSolution(s.no, 'title', e.target.value)}
                    />
                  </label>
                  <label className="admin-field">
                    Description
                    <textarea
                      rows="2"
                      value={s.text}
                      onChange={(e) => updateSolution(s.no, 'text', e.target.value)}
                    />
                  </label>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'settings' && (
          <section className="admin-panel">
            <div className="admin-panel-head">
              <div>
                <h2>Contact Details &amp; Security</h2>
                <p>Update public phone, email, location, and your admin console passcode.</p>
              </div>
              <button type="button" className="admin-ghost-btn danger" onClick={handleResetDefaults}>
                Reset Defaults
              </button>
            </div>
            <form className="admin-form-grid" onSubmit={saveContactSettings}>
              <label className="admin-field">
                Phone Display
                <input
                  value={contactDraft.phoneDisplay}
                  onChange={(e) => setContactDraft((c) => ({ ...c, phoneDisplay: e.target.value }))}
                  required
                />
              </label>
              <label className="admin-field">
                Public Email
                <input
                  type="email"
                  value={contactDraft.email}
                  onChange={(e) => setContactDraft((c) => ({ ...c, email: e.target.value }))}
                  required
                />
              </label>
              <label className="admin-field">
                Location
                <input
                  value={contactDraft.location}
                  onChange={(e) => setContactDraft((c) => ({ ...c, location: e.target.value }))}
                  required
                />
              </label>
              <label className="admin-field">
                Change Admin Passcode (optional)
                <input
                  type="password"
                  value={newPasscode}
                  onChange={(e) => setNewPasscode(e.target.value)}
                  placeholder="Min 4 characters"
                />
              </label>
              <div className="admin-field full" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="button button-blue" type="submit">
                  Save Settings
                </button>
              </div>
            </form>
          </section>
        )}
      </main>

      {toast && (
        <div className="admin-toast" role="status" aria-live="polite">
          <i /> {toast}
        </div>
      )}
    </div>
  );
}
