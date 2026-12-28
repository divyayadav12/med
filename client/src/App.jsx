import React, { useEffect, useMemo, useRef, useState } from 'react';
import fallback from './fallback.json';

const API = import.meta.env.VITE_API_URL || '/api';
import DASH from './dashboardImage.js';
import LOGO from './logoImage.js';
const MOBILE = 'https://advance.softy.care/assets/real/Medonext-HMS-mobile-login-1-e1760610516991.png';

async function api(path, options = {}) {
  const token = localStorage.getItem('medonext_token');
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

/* 3D tilt card: follows the mouse, lifts image/text layers with translateZ, adds glare */
function Tilt({ children, className = '' }) {
  const ref = useRef(null);
  const move = (e) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(900px) rotateY(${(x - .5) * 16}deg) rotateX(${(.5 - y) * 16}deg) translateY(-6px)`;
    el.style.setProperty('--gx', `${x * 100}%`); el.style.setProperty('--gy', `${y * 100}%`);
  };
  const leave = () => { if (ref.current) ref.current.style.transform = ''; };
  return <div ref={ref} className={`tilt ${className}`} onMouseMove={move} onMouseLeave={leave}>{children}<span className="glare" /></div>;
}

function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: .12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

function Counter({ to, suffix = '' }) {
  const [n, setN] = useState(0); const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const start = performance.now();
      const tick = (t) => { const p = Math.min(1, (t - start) / 1400); setN(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold: .4 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{n.toLocaleString('en-IN')}{suffix}</span>;
}

const journey = [
  ['Reception', 'Patient registers once. Token, doctor queue and visit type appear instantly.', ['ABHA creation & linking at registration', 'Smart token and doctor queue', 'Appointment, walk-in and emergency flow']],
  ['OPD & EMR', 'Doctor sees history, writes the prescription and orders tests from one screen.', ['Complete patient history in one view', 'E-prescription with dosage templates', 'Lab & radiology orders from the same screen']],
  ['Laboratory', 'Barcode sample moves to the lab. The report returns to the patient record.', ['Barcode sample tracking', 'Analyser integration, no manual entry', 'Report auto-shared to doctor & patient']],
  ['Pharmacy', 'The prescription reaches the counter. Stock updates with every dispense.', ['Prescription directly at the counter', 'Batch, expiry and stock alerts', 'GST-ready pharmacy billing']],
  ['IPD & Ward', 'Bed, nursing notes, rounds and charges stay connected during admission.', ['Bed management & ward rounds', 'Nursing notes and vitals charting', 'Every charge captured automatically']],
  ['Billing', 'Every charge is already present — no hunting through registers.', ['OPD, IPD, pharmacy & lab in one bill', 'Insurance / TPA and package billing', 'Discount approval with full audit trail']],
  ['Discharge', 'The discharge summary closes the journey cleanly, with follow-up reminders.', ['One-click discharge summary', 'Follow-up appointment reminders', 'WhatsApp / SMS report sharing']]
];

const features = [
  ['Queue optimisation', 'Auto tokens, smart doctor scheduling, appointment flow and billing validation.'],
  ['Predictive MIS', 'Revenue trend, patient-flow prediction, cost vs performance and quality alerts.'],
  ['Clinical AI', 'Voice-to-text reporting, discharge templates, health summaries and follow-ups.'],
  ['IoT & devices', 'Diagnostic devices, lab analysers and barcode samples reporting directly.'],
  ['CRM that converts', 'WhatsApp, SMS and email reminders with a visible follow-up pipeline.'],
  ['Secure by design', 'Role-based access, activity monitoring, encryption and automated cloud backup.']
];

const faqs = [
  ['Will our staff actually use it?', 'Setup, training and support come with a person, not only a PDF. In the demo, run your own hospital workflow and judge the screens with your team.'],
  ['How is pricing decided?', 'Your written quote is built from beds/facility size, departments and modules, and deployment/support — discussed openly in the demo.'],
  ['Is it ABDM / ABHA ready?', 'ABHA creation and linking happen at registration, records move only with patient consent, and role-based access controls who sees what. Supporting documents are shared and verified at the demo.'],
  ['Can we start with a few modules?', 'Yes. Switch on the modules your departments will actually use — OPD, IPD, pharmacy, lab, billing and more — and grow from there.'],
  ['How long does implementation take?', 'Most hospitals go live in days, not months. Our team configures your departments, tariffs and roles, trains your staff, and stays with you through go-live.'],
  ['Can MedoNext be customized for our hospital?', 'Yes — customization is our differentiator. Workflows, forms, case papers, reports and roles are configured around how your hospital actually works, during implementation.'],
  ['Does it work for personal doctors and small clinics?', 'Yes. Personal doctors and specialty clinics use MedoNext for appointments, OPD, e-prescription and follow-ups, with screens built for speed.'],
  ['What support do we get after go-live?', 'Training and support come with a person, not only a manual. Gour Software & Service has worked in healthcare for 23 years and supports hospitals after go-live.'],
  ['Can we see a demo with our own workflow?', 'Yes. Book a personalized demo and our team will walk through your departments, roles and reports on the actual system.'],
  ['Is our patient data secure?', 'Role-based access controls who sees what, and records move only with patient consent. Access for each staff role is configured during setup.']
];

function SectionHead({ kicker, title, text }) {
  return <Reveal className="head"><span className="kicker">{kicker}</span><h2>{title}</h2>{text && <p>{text}</p>}</Reveal>;
}

const MODULE_IMAGES = {
  'Reception & Queue': 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=80',
  'OPD & EMR': 'https://images.unsplash.com/photo-1638202993928-7267aad84c31?auto=format&fit=crop&w=900&q=80',
  'IPD & Ward': 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=900&q=80',
  'Laboratory': 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=900&q=80',
  'Pharmacy': 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=900&q=80',
  'Billing & Finance': 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=900&q=80',
  'Radiology': 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=900&q=80',
  'Discharge & TPA': 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80',
  'Reports & Analytics': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
};
function ImageCard({ item, tall }) {
  return (
    <Tilt className={`card image-card ${tall ? 'tall' : ''}`}>
      <div className="card-img"><img src={MODULE_IMAGES[item.title] || item.image} alt={item.title} loading="lazy" onError={e => { e.currentTarget.style.display = 'none'; }} /></div>
      <div className="card-body layer">
        {item.subtitle && <small>{item.subtitle}</small>}
        <h3>{item.title}</h3>
        {item.description && <p>{item.description}</p>}
      </div>
    </Tilt>
  );
}

const DETAIL_PAGES = {
  'sol-multi': { kicker: 'Solutions', title: 'Multi-specialty Hospitals', text: 'OPD, IPD, laboratory, pharmacy, radiology and billing on one record, so high patient volume does not mean high confusion.', points: [['One patient record across departments','Registration, consultation, investigations, dispensing and billing all read and write the same record. No re-typing, no duplicate files.'],['Department queues that stay in sync','Token queues, ward census and lab workload update live for every counter.'],['Management numbers daily','Occupancy, collections and department load visible without waiting for month-end registers.']] },
  'sol-small': { kicker: 'Solutions', title: 'Small & Medium Hospitals', text: 'A practical system your existing staff can learn quickly, with implementation and training handled by our team.', points: [['Go live without a big IT team','Setup, data preparation and staff training are handled by the MedoNext team during implementation.'],['Only the modules you need','Start with OPD, pharmacy and billing; add lab, IPD or radiology when you grow.'],['Configured to your tariffs','Your consultation fees, packages and discounts are set up exactly as you charge today.']] },
  'sol-nursing': { kicker: 'Solutions', title: 'Nursing Homes', text: 'Registration, admission, ward care and billing simplified for lean teams that cannot afford administrative overhead.', points: [['Admission to discharge, one flow','Bed allotment, nursing notes, doctor rounds and discharge summary in one place.'],['Billing captured at the bedside','Every medicine, test and procedure posts to the bill as it happens.'],['Clear discharge summaries','Summaries prepared from the treatment record, ready to print and hand over.']] },
  'sol-clinic': { kicker: 'Solutions', title: 'Specialty Clinics', text: 'Appointments, consultation records and prescriptions for single-specialty and personal doctor practices.', points: [['Fast OPD for personal doctors','Token, queue, e-prescription and follow-up reminders in a screen built for speed.'],['Your case papers, your format','Consultation forms configured for your specialty — not a generic template.'],['Patient history in one click','Past visits, reports and prescriptions open together during consultation.']] },
  'sol-diagnostic': { kicker: 'Solutions', title: 'Diagnostic Centers', text: 'Sample tracking, report formats and referring-doctor workflows for laboratories and imaging centers.', points: [['Barcode sample tracking','Every sample tracked from collection to report, with status visible at the counter.'],['Report formats your doctors trust','Normal ranges, templates and signatures configured per test.'],['Referring doctor records','Referrals, commissions and report delivery tracked without separate registers.']] },
  'sol-groups': { kicker: 'Solutions', title: 'Hospital Groups', text: 'Multiple facilities on one platform, with group-level reporting and facility-level control.', points: [['Every facility, one dashboard','Occupancy, revenue and operations compared across your hospitals in real time.'],['Shared masters, local control','Common tariffs and item masters with facility-level roles and permissions.'],['Scales as you add hospitals','New facilities are configured on the same platform without rebuilding the system.']] },
  'mod-opd': { kicker: 'Modules', title: 'OPD & EMR', text: 'Registration, token queue, consultation, e-prescription and test orders on one patient record.', points: [['Queue the whole hospital can see','Doctors, pharmacy and lab see the same live queue and orders.'],['E-prescription that reaches pharmacy','Prescribed medicines appear at the pharmacy counter before the patient does.'],['History without searching files','Previous visits, reports and prescriptions open with the current consultation.']] },
  'mod-ipd': { kicker: 'Modules', title: 'IPD & Ward', text: 'Admission, bed management, nursing care, doctor rounds and discharge in one flow.', points: [['Live bed status','Reception, nursing and management see the same occupancy, updated instantly.'],['Nursing and rounds documented','Vitals, medication administration and round notes recorded at the bedside.'],['Discharge without delay','Summary and final bill prepared from the treatment record itself.']] },
  'mod-lab': { kicker: 'Modules', title: 'Laboratory', text: 'Test orders, barcode sample tracking, result entry and report delivery connected to the patient record.', points: [['Orders flow from OPD and wards','No separate requisition slips; orders arrive with patient and doctor details.'],['Barcode-tracked samples','Collection, processing and reporting status visible at every step.'],['Reports on the patient record','Results attach to the visit and are visible to the treating doctor immediately.']] },
  'mod-pharmacy': { kicker: 'Modules', title: 'Pharmacy', text: 'Dispensing against e-prescriptions, batch and expiry control, and stock that matches the shelf.', points: [['Dispense against the prescription','Medicines, dosage and quantity come straight from the doctor\'s order.'],['Expiry and batch control','Near-expiry stock flagged before it becomes a loss.'],['Billing posts automatically','Every dispense adds to the patient bill without re-entry.']] },
  'mod-billing': { kicker: 'Modules', title: 'Billing & Finance', text: 'Charges captured where care happens, packages and discounts handled cleanly, collections visible daily.', points: [['No charge remembered at discharge','Tests, medicines and procedures post to the bill as they happen.'],['Packages, TPA and discounts','Your tariff structures configured exactly as your hospital charges.'],['Daily collection clarity','Counter-wise and mode-wise collections reconciled the same day.']] },
  'mod-radiology': { kicker: 'Modules', title: 'Radiology', text: 'Imaging orders, scheduling and reporting connected to OPD, IPD and billing.', points: [['Orders with clinical context','Study requests arrive with diagnosis and referring doctor details.'],['Scheduling without clashes','Machine slots and patient appointments managed in one calendar.'],['Reports on the record','Findings attach to the patient file for the treating team.']] },
};

const POLICY_PAGES = {
  'cancellation-refund': { kicker: 'Cancellation & Refund', title: 'Cancellation & Refund Policy', intro: 'Clear rules for cancelling your MedoNext subscription and when refunds apply — no surprises.', img: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1800&q=80', lead: 'We value the trust hospitals place in us, so our subscription terms are kept simple and transparent. This page explains how cancellation works, when a refund is possible, and how renewal happens.', cards: [
    ['1. Cancelling your subscription','You can cancel anytime from your MedoNext dashboard or by emailing support@medonext.com. Cancellation takes effect at the end of your current billing cycle, so your team keeps access until then.'],
    ['2. When refunds apply','Refunds are available only when requested within 7 days of the initial purchase, and only if the software has not yet been used to generate reports or billing.'],
    ['3. When refunds do not apply','Once active data usage or customization work has begun, refunds are not applicable. Yearly plans are non-refundable after the first 7 days.'],
    ['4. Auto-renewal','Subscriptions renew automatically unless you cancel before the next billing date. We recommend noting your renewal date so there are no surprises.'],
    ['5. Demo & trial plans','Free demo and trial plans are for evaluation only. No refunds apply to free or promotional plans.'],
    ['6. Billing support','For any billing or refund question, email support@medonext.com with your registered ID and our team will help you during business hours, 10 AM – 7 PM IST.']] },
  'cookie-policy': { kicker: 'Cookie Policy', title: 'Cookie Policy', intro: 'How MedoNext uses cookies to keep you logged in securely, make the platform faster, and improve hospital workflows.', img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1800&q=80', lead: 'Cookies are small text files stored on your device that help websites function smoothly, remember preferences and understand usage. By using MedoNext, you consent to cookies as described here. They help us secure accounts, speed up the platform and personalize your experience.', cards: [
    ['Essential cookies','Required for secure login, session authentication and smooth operation of core modules. Without these, login, patient records and billing cannot work. Duration: session.'],
    ['Analytics cookies','Help us understand how features are used so we can improve workflows and performance insights. Duration: 6–24 months.'],
    ['Functional cookies','Remember your display settings, language and dashboard preferences so the platform opens the way you left it. Duration: 12 months.'],
    ['Marketing cookies','Used to show relevant information about MedoNext and measure campaign performance. Duration: 1–24 months.'],
    ['Managing your preferences','You can accept, reject or manage cookies in your browser settings — in Chrome: Settings → Privacy & Security → Site Settings → Cookies. Disabling essential cookies may affect core functions.'],
    ['Compliance & contact','Our cookie practices align with India\'s data protection principles and GDPR/HIPAA-aligned workflows where applicable. Questions: support@medonext.com · Singapore Township Annex, Talawali Chanda, Mangliya, Indore 453771.']] },
  'data-processing': { kicker: 'Data Processing Agreement', title: 'Data Processing Agreement', intro: 'How MedoNext collects, stores, processes and protects patient data on behalf of your hospital.', img: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1800&q=80', lead: 'This agreement is part of the service terms between MedoNext (Gour Software & Services Pvt. Ltd.) and your healthcare organization. Your hospital decides how patient data is used; MedoNext processes it only on your instructions, solely to deliver hospital management services.', cards: [
    ['Definitions','Personal data is any information relating to a patient or identifiable individual. Processing covers storage, retrieval, organization, transmission and deletion. Your hospital is the controller; MedoNext is the processor.'],
    ['Roles & responsibilities','Your hospital owns and controls all patient records and ensures data entered is accurate and lawful. MedoNext never sells, shares or uses your data for any commercial purpose.'],
    ['Security & protection','End-to-end encryption for stored and transmitted data, secure cloud hosting with firewall and access controls, multi-level authentication, and daily automated encrypted backups.'],
    ['Access & authorization','Patient data access is strictly role-based. Your admins manage staff permissions and logins; our support team accesses data only when you authorize it for troubleshooting.'],
    ['Retention, export & deletion','Data stays stored securely while your subscription is active. You may request an export anytime (PDF, Excel, EMR records). After cancellation, data may be retained for 60 days before secure deletion.'],
    ['Third parties, breaches & compliance','Secure cloud and messaging integrations (such as WhatsApp or SMS) do not view patient medical details. Any security incident is notified to you immediately with mitigation steps. We follow India\'s DPDP Act 2023, GDPR where applicable, and NABL data workflow standards for labs.']] },
  'acceptable-use': { kicker: 'Acceptable Use Policy', title: 'Acceptable Use Policy', intro: 'MedoNext is built for ethical, compliant and secure digital healthcare. These are the rules every user agrees to.', img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1800&q=80', lead: 'By accessing or using MedoNext, you agree to this policy. It describes what the platform is meant for, what is not allowed, and how we keep patient data and the system itself safe.', cards: [
    ['1. Intended use','Lawful healthcare operations only: patient registration, treatment, billing and documentation; hospital administration; pharmacy, lab, radiology and bio-waste management; doctor and staff scheduling, tele-consultation and follow-ups.'],
    ['2. Prohibited activities','No inaccurate, illegal or fraudulent records; no sharing patient data without consent; no reselling or unauthorized access; no bypassing security; no reverse-engineering or cloning; no spam or bulk unsolicited messaging; no malware or harmful code.'],
    ['3. Patient confidentiality','Patient data must be used strictly for diagnosis and treatment, following your hospital\'s authorization levels. Sharing personal logins between staff is strictly prohibited.'],
    ['4. Accounts & access','Every user must have an individual login. Admins are responsible for granting and removing staff access, and compromised passwords must be reset immediately.'],
    ['5. System integrity','Do not use scripts or bots to overload the system, and do not export or copy data in bulk without authorization. Report any security or access issue to support immediately.'],
    ['6. Enforcement & reporting','Accounts that violate this policy may be suspended or terminated; serious violations can mean permanent removal and legal action. Report misuse to support@medonext.com. We may revise this policy as regulations change.']] },
};

export default function App() {
  const [route, setRoute] = useState(location.hash.replace('#', '') || 'home');
  const [content, setContent] = useState(fallback.content);
  const [reviews, setReviews] = useState(fallback.reviews);
  const [menu, setMenu] = useState(false);
  const [navHidden, setNavHidden] = useState(false);

  useEffect(() => {
    const onHash = () => { setRoute(location.hash.replace('#', '') || 'home'); setMenu(false); window.scrollTo({ top: 0 }); };
    addEventListener('hashchange', onHash);
    let lastY = window.scrollY; let acc = 0; let hidden = false;
    const onScroll = () => {
      const y = window.scrollY; const dy = y - lastY; lastY = y;
      if (y <= 120) { acc = 0; if (hidden) { hidden = false; setNavHidden(false); } return; }
      if ((dy > 0 && !hidden) || (dy < 0 && hidden)) {
        acc += dy;
        if (!hidden && acc > 90) { hidden = true; acc = 0; setNavHidden(true); }
        else if (hidden && acc < -90) { hidden = false; acc = 0; setNavHidden(false); }
      } else acc = 0;
    };
    addEventListener('scroll', onScroll, { passive: true });
    api('/content').then(d => Array.isArray(d) && d.length && setContent(d)).catch(() => {});
    api('/reviews').then(d => { if (Array.isArray(d) && d.length) setReviews([...d, ...fallback.reviews.filter(f => !d.some(x => x.name === f.name))]); }).catch(() => {});
    return () => { removeEventListener('hashchange', onHash); removeEventListener('scroll', onScroll); };
  }, []);

  const by = (type) => content.filter(c => c.type === type).sort((a, b) => (a.order || 0) - (b.order || 0));
  const pageOf = { about: 'about', modules: 'features', journey: 'features', products: 'product', team: 'team', reviews: 'case-studies', faq: 'faq', demo: 'contact' };
  const go = (id) => { location.hash = pageOf[id] || id; setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 80); };
  const page = (name) => { setMenu(false); location.hash = name; };
  useEffect(() => { document.body.dataset.route = route; }, [route]);
  useEffect(() => {
    const rows = [...document.querySelectorAll('.section .grid3,.section .grid4,.section .grid2,.auto-cards .static-grid')];
    const state = rows.map(el => ({ el, dir: 1, pause: false }));
    state.forEach(st => {
      st.el.addEventListener('mouseenter', () => st.pause = true);
      st.el.addEventListener('mouseleave', () => st.pause = false);
      st.el.addEventListener('touchstart', () => st.pause = true, { passive: true });
      st.el.addEventListener('touchend', () => setTimeout(() => st.pause = false, 2500), { passive: true });
    });
    const timer = setInterval(() => {
      state.forEach(st => {
        if (st.pause || st.el.scrollWidth <= st.el.clientWidth + 10) return;
        st.el.scrollLeft += st.dir * 0.7;
        if (st.el.scrollLeft >= st.el.scrollWidth - st.el.clientWidth - 2) st.dir = -1;
        if (st.el.scrollLeft <= 0) st.dir = 1;
      });
    }, 24);
    return () => clearInterval(timer);
  }, [route, content]);

  if (route === 'admin') return <Admin />;

  return (
    <div className="site">
      <div className="bg-orbs"><i /><i /><i /></div>
      <header className={`nav ${navHidden && !menu ? 'nav-hidden' : ''}`}>
        <a className="logo" href="#home"><img className="brand-logo" src={LOGO} alt="MedoNext" /></a>
        <button className="burger" onClick={() => setMenu(!menu)} aria-label="Menu">☰</button>
        <nav className={menu ? 'open' : ''}>
          <button className={route === 'home' ? 'active' : ''} onClick={() => page('home')}>Home</button>
          <button className={route === 'about' ? 'active' : ''} onClick={() => page('about')}>About Us</button>
          <div className="more-menu">
            <button className={route === 'solutions' ? 'active' : ''} onClick={() => page('solutions')}>Solutions</button>
            <div className="dropdown mega">
              <button onClick={() => page('sol-multi')}>Multi-specialty Hospitals</button>
              <button onClick={() => page('sol-small')}>Small &amp; Medium Hospitals</button>
              <button onClick={() => page('sol-nursing')}>Nursing Homes</button>
              <button onClick={() => page('sol-clinic')}>Specialty Clinics</button>
              <button onClick={() => page('sol-diagnostic')}>Diagnostic Centers</button>
              <button onClick={() => page('sol-groups')}>Hospital Groups</button>
            </div>
          </div>
          <div className="more-menu">
            <button className={route === 'features' ? 'active' : ''} onClick={() => page('features')}>Modules</button>
            <div className="dropdown mega">
              <button onClick={() => page('mod-opd')}>OPD &amp; EMR</button>
              <button onClick={() => page('mod-ipd')}>IPD &amp; Ward</button>
              <button onClick={() => page('mod-lab')}>Laboratory</button>
              <button onClick={() => page('mod-pharmacy')}>Pharmacy</button>
              <button onClick={() => page('mod-billing')}>Billing &amp; Finance</button>
              <button onClick={() => page('mod-radiology')}>Radiology</button>
              <button onClick={() => page('product')}>All Products</button>
            </div>
          </div>
          <button className={route === 'technology' ? 'active' : ''} onClick={() => page('technology')}>Technology</button>
          <button className={route === 'why' ? 'active' : ''} onClick={() => page('why')}>Why MedoNext</button>
          <div className="more-menu">
            <button>More</button>
            <div className="dropdown">
              <button onClick={() => page('case-studies')}>Case Studies</button>
              <button onClick={() => page('team')}>Our Team</button>
              <button onClick={() => page('careers')}>Careers</button>
              <button onClick={() => page('faq')}>FAQs</button>
            </div>
          </div>
          <button className={route === 'contact' ? 'active' : ''} onClick={() => page('contact')}>Contact</button>
          <button className="btn small demo-btn" onClick={() => page('contact')}>Book a Demo</button>
        </nav>
      </header>

      {/* HERO */}
      <section className="hero pg pg-home">
        <Reveal className="hero-copy">
          <span className="hero-eyebrow">MedoNext HMS · One intelligent platform. Every hospital operation connected.</span><h1>Intelligent Hospital Management.<br /><em>Designed Around Your Workflow.</em></h1>
          <p>Connect hospital departments, simplify everyday operations, and manage healthcare workflows through one integrated technology platform — configured around how your hospital actually works.</p>
          <div className="cta">
            <button className="btn" onClick={() => go('demo')}>Book a Personalized Demo</button>
            <button className="btn ghost" onClick={() => go('modules')}>Explore Our Platform</button>
          </div>
          <div className="badges">{['ABDM Enabled', 'HIPAA aligned', 'HL7 aligned', 'NABH aligned', 'JCI aligned'].map(b => <span key={b}>{b}</span>)}</div>
          <small className="note">Aligned-workflow wording only. Supporting documents are shared and verified at the demo. Sample dashboard numbers are labelled as sample data.</small>
        </Reveal>

        <Reveal className="hero-3d" delay={120}>
          <Tilt className="dash-card">
            <div className="dash-top"><span /><span /><span /><b>Inside a connected hospital</b><small>Sample data</small></div>
            <img src={DASH} alt="MedoNext HMS dashboard" />
            <svg className="ecg" viewBox="0 0 600 60" preserveAspectRatio="none"><polyline points="0,30 90,30 115,8 140,52 165,30 280,30 305,8 330,52 355,30 600,30" /></svg>
          </Tilt>
          <div className="float-card fc1"><small>OPD today · Sample</small><b><Counter to={248} /></b></div>
          <div className="float-card fc2"><small>Bed occupancy · Sample</small><b><Counter to={76} suffix="%" /></b></div>
          <div className="float-card fc3"><small>Reports pending · Sample</small><b><Counter to={18} /></b></div>
          <img className="phone floaty" src={MOBILE} alt="MedoNext mobile app" />
        </Reveal>
      </section>

      {/* HOSPITAL LOGO MARQUEE */}
      <section className="marquee-wrap pg pg-home pg-case-studies">
        <p>Trusted by 500+ doctors, hospitals and clinics</p>
        <div className="marquee"><div className="track">
          {[...by('hospital'), ...by('hospital')].map((h, i) => (
            <div className="logo-card" key={i}><img src={h.image} alt={h.title} loading="lazy" onError={e => e.currentTarget.remove()} /><span>{h.title}</span></div>
          ))}
        </div></div>
      </section>


      {/* ABOUT / WHY MEDONEXT */}
      <section id="about" className="section pg pg-about">
        <SectionHead kicker="About MedoNext" title="Why hospitals choose MedoNext" text="MedoNext HMS by Gour Software & Service, Indore is built for Indian hospitals and clinics — fast OPD flow, clear billing, connected departments and support from people who understand hospital work." />
        <div className="grid3">
          {[['One patient, one record', 'Registration se discharge tak ek hi record. Dobara typing nahi, lost paper nahi, har department ko sahi jaankari turant milti hai.'],
            ['Faster OPD & billing', 'Smart token queue, doctor scheduling aur auto charge capture se patient waiting time aur billing leakage dono kam hote hain.'],
            ['Management ko full control', 'Live dashboard par OPD, bed occupancy, collections, pending reports aur department performance — kabhi bhi, kahin se bhi.'],
            ['Doctors ke liye easy screens', 'Prescription, lab order, discharge summary aur follow-up ek hi screen se. Staff training ke saath go-live support milta hai.'],
            ['Mobile apps for every role', 'Doctor, patient aur management apps se appointments, reports, reminders aur approvals phone par hi ho jate hain.'],
            ['Safe, compliant, backed up', 'Role-based access, activity logs, ABHA/ABDM workflow aur automated cloud backup ke saath aapka data surakshit rehta hai.']]
            .map(([t, d], i) => <Reveal key={t} delay={(i % 3) * 80}><Tilt className="card mini big"><span className="step-no">0{i + 1}</span><h3>{t}</h3><p>{d}</p></Tilt></Reveal>)}
        </div>
      </section>



      <section className="section pg pg-about">
        <SectionHead kicker="Who We Are" title={<>Gour Software &amp; Services — <span className="grad-text">23 years in healthcare</span></>} text="For over two decades we have built cloud-based hospital systems, EMR, medical billing and connected pharmacy and lab software for hospitals and clinics across India — helping hospitals control cost, staff save time, and patients receive better care. Most of our new customers arrive through referrals from existing ones." />
        <div className="about-stats">
          {[['20+','Team members — support experts, product builders and designers'],['99.9%','System uptime across live hospitals'],['25k+','Support tickets resolved'],['500+','Hospitals & clinics onboarded'],['24/7','Onboarding and support availability']].map(([n,l]) => <div className="about-stat" key={l}><b>{n}</b><span>{l}</span></div>)}
        </div>
        <div className="grid3 static-grid">
          {[['Our Mission','Doctor-friendly, intelligent software designed with doctors and administrators: it saves valuable time, prevents revenue leakage, improves patient satisfaction and standardizes operations to global healthcare benchmarks.'],
            ['Our Vision','To be the hospital management platform Indian healthcare relies on: simpler cloud operations, EMR that empowers doctors, inventory control that lowers cost, and billing that stays compliant.'],
            ['Customer-First, Always','Every feature is designed around the people who use it daily: doctors, nurses, reception, pharmacy, lab and management.'],
            ['Simple & Reliable','Built for doctors, not tech experts. If a screen needs a manual, we redesign the screen.'],
            ['Long-Term Relationships','We grow with our partners. Onboarding, training and after-sales support stay with the same team that built your system.'],
            ['Quality Without Compromise','Every release is checked strictly before it reaches your hospital — fast, secure and ready to scale with your beds and branches.'],
            ['Dedicated Support','From first setup to daily questions, help is a call away — phone and WhatsApp support from people who know hospital work.'],
            ['Our Philosophy','Trustworthy in what we promise, helpful when you call, straightforward in how we work — no complexity, no jargon.'],
            ['More Than Software','We do not just install a system; we give your hospital a working edge — connected departments, clear numbers and calmer counters.']]
            .map(([t, d]) => <Reveal key={t}><div className="card mini big"><h3>{t}</h3><p>{d}</p><button className="card-btn" onClick={() => page('contact')}>Book a Demo →</button></div></Reveal>)}
        </div>
      </section>

      {/* IMPACT — Sheryians-style big heading + tall image cards */}
      <section className="section impact pg pg-home pg-why">
        <Reveal className="impact-head">
          <span className="impact-tag">IMPACT</span>
          <h2>How We Are Doing It Faster<br />And Better Than Others!</h2>
        </Reveal>
        <div className="impact-grid">
          {[
            ['Doctors on one record', 'Consultation, history and orders from a single screen.', 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=80'],
            ['Wards that stay in sync', 'Bed status, nursing notes and rounds updated live.', 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=900&q=80'],
            ['Lab reports, faster', 'Barcode samples and reports back on the patient record.', 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80'],
            ['Pharmacy without queues', 'Prescriptions reach the counter before the patient.', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80'],
            ['Billing without hunting', 'Every charge captured where care happens.', 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80'],
            ['Reception that moves', 'Token, queue and registration in seconds.', 'https://images.unsplash.com/photo-1666214280557-f1b5022eb634?auto=format&fit=crop&w=900&q=80'],
            ['Management, in real time', 'Occupancy, collections and department load daily.', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80'],
            ['Support from people', '23 years in healthcare, training and go-live help.', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80'],
          ].map(([title, desc, img], i) => (
            <Reveal key={title} delay={(i % 4) * 90} className={i % 4 === 1 ? 'impact-mid' : ''}>
              <Tilt className="impact-card">
                <img src={img} alt={title} loading="lazy" onError={e => e.currentTarget.remove()} />
                <span className="impact-arrow">↗</span>
                <div className="impact-caption"><h3>{title}</h3><p>{desc}</p></div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      {/* MODULES */}
      <section id="modules" className="section pg pg-features pg-home">
        <SectionHead kicker="Modules" title="Every department. One connected system." text="Nine modules share one patient record — a prescription in OPD reaches pharmacy, lab orders reach diagnostics, and every charge reaches billing without re-entry. Hover any card: it tilts in 3D." />
        <div className="grid3">{by('module').map((m, i) => <Reveal key={m._id || m.title} delay={(i % 3) * 80}><ImageCard item={m} /></Reveal>)}</div>
      </section>

      {/* PATIENT JOURNEY */}
      <section id="journey" className="section pg pg-features pg-home">
        <SectionHead kicker="Patient Journey" title="Scroll down. Walk through the hospital." text="One patient record moves through every department. No repeated typing. No lost paper. No blind spots." />
        <div className="journey-stack">
          {journey.map(([t, d, points], i) => (
            <div className="stack-wrap" key={t} style={{ top: `${104 + i * 16}px`, zIndex: i + 1 }}>
              <div className="stack-card">
                <div className="stack-left">
                  <div className="stack-meta"><span>STEP {String(i + 1).padStart(2, '0')}</span><b>{i === 0 ? 'Start Here' : i === journey.length - 1 ? 'Journey Complete' : 'Connected Flow'}</b></div>
                  <span className="step-no">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{t}</h3><p>{d}</p>
                  <small>Step {i + 1} of {journey.length} · One connected patient record</small>
                </div>
                <div className="stack-right">
                  <ul>{points.map(pt => <li key={pt}>{pt}</li>)}</ul>
                  <button className="btn full" onClick={() => go('demo')}>See {t} in a Live Demo →</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>




      {/* PRODUCTS + GALLERY */}
      <section id="products" className="section pg pg-product">
        <SectionHead kicker="Product Family" title="Built for hospitals. A family for every facility." text="Gour Software & Service, Indore — building hospital software with two decades of domain experience." />
        <div className="grid3">{by('product').map((p, i) => <Reveal key={p._id || p.title} delay={(i % 3) * 80}><ImageCard item={p} /></Reveal>)}</div>
        <div className="grid2 gallery">{by('gallery').map((g, i) => <Reveal key={g._id || g.title} delay={(i % 2) * 80}><ImageCard item={g} tall /></Reveal>)}</div>
      </section>


      {/* IMPLEMENTATION */}
      <section className="section pg pg-product pg-about">
        <SectionHead kicker="Implementation" title="Live in days, not months." text="Our team sets up your departments, trains your staff and stays with you after go-live — so the software is actually used, not just installed." />
        <div className="grid4">
          {[['1 · Understand', 'We study your beds, departments, billing flow and current registers or software.'],
            ['2 · Configure', 'Modules, users, roles, charges, pharmacy stock and lab tests are set up for your hospital.'],
            ['3 · Train', 'Reception, doctors, nurses, pharmacy, lab and billing staff get role-wise hands-on training.'],
            ['4 · Go live & support', 'Go-live handholding, phone/WhatsApp support and regular updates after launch.'],
            ['5 · Grow with you', 'New departments, branches and modules are added on the same platform as your hospital grows.']]
            .map(([t, d], i) => <Reveal key={t} delay={i * 70}><Tilt className="card mini big"><h3>{t}</h3><p>{d}</p></Tilt></Reveal>)}
        </div>
      </section>

      {/* PRICING */}
      <section className="section pg pg-product">
        <SectionHead kicker="Pricing" title="Priced for your hospital. Quoted in writing." text="No invented figure on this page. Your quote is built from three things, discussed openly in the demo." />
        <div className="grid3">
          {[['Beds & facility size', 'A small nursing home and a large multi-specialty hospital do not need the same setup.'],
            ['Departments & modules', 'Switch on only the modules your departments will actually use.'],
            ['Deployment & support', 'Deployment model, implementation, training and support confirmed in the demo.']]
            .map(([t, d], i) => <Reveal key={t} delay={i * 80}><Tilt className="card mini big"><small>Driver {i + 1}</small><h3>{t}</h3><p>{d}</p></Tilt></Reveal>)}
        </div>
        <Reveal className="center"><button className="btn" onClick={() => go('demo')}>Get my written quote →</button></Reveal>
      </section>

      {/* TEAM */}
      <section id="team" className="section pg pg-team pg-about">
        <SectionHead kicker="Team" title={<>People behind <span className="grad-text">the product</span></>} text="Board members and the developer, sales & marketing team behind MedoNext. Managed from the admin CMS." />
        <div className="team-grid">
          {by('team').map((t, i) => (
            <Reveal key={t._id || t.title} delay={(i % 4) * 70}><Tilt className="card team-card">
              <img src={t.image} alt={t.title} loading="lazy" onError={e => e.currentTarget.remove()} />
              <div className="layer"><h3>{t.title}</h3><p>{t.subtitle}</p></div>
            </Tilt></Reveal>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section id="reviews" className="section pg pg-case-studies pg-home">
        <SectionHead kicker="Reviews" title="What hospital teams say" text="New reviews are saved as draft in the CMS and go live only after admin approval." />
        <div className="review-marquee">
          {[reviews.filter((_, i) => i % 2 === 0), reviews.filter((_, i) => i % 2 === 1)].map((row, r) => (
            <div className={`review-track ${r === 1 ? 'reverse' : ''}`} key={r}>
              {[...row, ...row, ...row, ...row].map((rev, i) => (
                <div className="review-card" key={i}>
                  <div className="review-head">
                    <span className="review-avatar">{(rev.name || 'M').trim()[0].toUpperCase()}</span>
                    <div><h3>{rev.name}</h3><small>{rev.role}{rev.facilityType ? ` · ${rev.facilityType}` : ''}</small></div>
                  </div>
                  <div className="review-stars"><b>{Number(rev.rating).toFixed(1)}</b> {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</div>
                  <p>“{rev.message}”</p>
                </div>
              ))}
            </div>
          ))}
        </div>
        <ReviewForm />
      </section>


      {/* DIGITAL RECORDS */}
      <section className="section pg pg-home digital-records">
        <div className="dr-inner">
          <span className="dr-kicker">MedoNext Digital Records</span>
          <h2>Medical records, digitized end to end</h2>
          <div className="dr-grid">
            <div><h3>Record Digitization</h3><p>Scanning and extraction of patient data from paper case files into structured, searchable digital records.</p></div>
            <div><h3>Handwritten Notes to Data</h3><p>Handwritten medical record extraction that turns doctor notes into clean, structured patient information.</p></div>
            <div><h3>24/7 Appointment Booking</h3><p>Virtual appointment booking connected to the same patient record, so front desk and doctors stay in sync.</p></div>
            <div><h3>Clinic Workflow, Simplified</h3><p>Medical records analysis and transcription into structured medical notes, built into your daily clinic workflow.</p></div>
          </div>
          <button className="btn" onClick={() => page('contact')}>Book a Demo</button>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section narrow pg pg-faq pg-home">
        <SectionHead kicker="FAQ" title="Questions, answered plainly." />
        {faqs.map(([q, a]) => <Reveal key={q}><details className="faq"><summary>{q}</summary><p>{a}</p></details></Reveal>)}
      </section>

      {/* DEMO */}
      <section id="demo" className="section split demo pg pg-contact">
        <div>
          <SectionHead kicker="Book a Demo" title="See your hospital running on MedoNext." text="Tell us a little about your facility. We will walk through your own workflow — reception to discharge — and answer pricing in writing." />
          <ol className="next-steps">
            <li><b>We call you</b> to understand beds, departments and your current system.</li>
            <li><b>30-minute walkthrough</b> with your workflow on screen, not a generic tour.</li>
            <li><b>Written quote</b> based on beds, modules and deployment — no obligation.</li>
          </ol>
          <div className="contact-side">
            <div><h3>✉ Email us</h3><p><a href="mailto:support@medonext.com">support@medonext.com</a><br />We reply within 24 hours.</p></div>
            <div><h3>☎ Give us a ring</h3><p><a href="tel:+917489956343">+91 74899 56343</a><br />Available Mon–Fri, 10am–7pm</p></div>
            <div><h3>⌂ Corporate Office</h3><p>Singapore Township Annex, Main Road, Talawali Chanda, Mangliya, Indore, Madhya Pradesh 453771</p></div>
            <div><h3>⌂ Marketing Office</h3><p>213, BM Tower, Sapna Sangeeta Rd, Old Agrawal Nagar, Indore, Madhya Pradesh 452001</p></div>
          </div>
        </div>
        <DemoForm />
      </section>



      {/* PRODUCT OVERVIEW / ECOSYSTEM */}
      <section className="section pg pg-home pg-about overview">
        <SectionHead kicker="Product Overview" title="One patient record. Every department connected." text="MedoNext HMS is built the way hospital work actually flows. A patient is registered once, and that single record travels with them — no re-typing at every desk, no department working from its own register, no charge remembered at discharge instead of captured where care happens." />
        <div className="journey-flow">
          {['Registration','Appointment','Consultation','Admission','Laboratory','Pharmacy','Billing','Discharge','Reports'].map((step, i) => (
            <div className="flow-step" key={step}><span>{String(i + 1).padStart(2, '0')}</span><b>{step}</b>{i < 8 && <i>→</i>}</div>
          ))}
        </div>
        <div className="grid3 static-grid">
          {[['For clinical teams','Doctors and nurses see history, orders, reports and prescriptions on one screen, so consultation time goes to the patient — not to searching files.'],
            ['For operations','Reception, wards, lab and pharmacy work from the same live queues and bed status, so handovers stop depending on phone calls and paper slips.'],
            ['For management','Occupancy, collections and department activity are visible as they happen, instead of being assembled from six registers at month-end.']]
            .map(([t, d]) => <Reveal key={t}><div className="card mini big"><h3>{t}</h3><p>{d}</p><button className="card-btn" onClick={() => page('contact')}>Book a Demo →</button></div></Reveal>)}
        </div>
      </section>

      {/* CUSTOMIZATION */}
      <section className="section pg pg-home pg-why customize auto-cards">
        <SectionHead kicker="Customization" title="Your Hospital. Your Workflows. Your Software." text="No two hospitals run the same way. MedoNext is engineered as configurable modules, so workflows, forms, roles and reports are aligned to your departments during implementation — instead of your staff bending around rigid software." />
        <div className="grid3 static-grid">
          {[['Configurable workflows','Registration, consultation, admission and discharge steps follow your hospital\'s own process, approvals and documentation habits.'],
            ['Department-specific setup','OPD, IPD, laboratory, pharmacy and billing each get the screens, queues and charges their team actually uses — nothing extra to learn.'],
            ['Role-based access','Reception, doctors, nurses, pharmacy, lab and management each see only what their role needs, keeping patient data controlled.'],
            ['Custom reports','Management reports are shaped around the questions your leadership asks — occupancy, collections, department performance.'],
            ['Business configurations','Tariffs, packages, pharmacy stock, lab test catalogues and billing rules are configured for your facility, not copied from a template.'],
            ['Scalable module architecture','Start with the modules you need today and switch on more departments as the hospital grows, on the same patient record.']]
            .map(([t, d]) => <Reveal key={t}><div className="card mini big"><h3>{t}</h3><p>{d}</p><button className="card-btn" onClick={() => page('contact')}>Book a Demo →</button></div></Reveal>)}
        </div>
      </section>

      {/* SOLUTIONS */}
      <section className="section pg pg-solutions pg-home auto-cards">
        <SectionHead kicker="Solutions" title="Built for the way your facility runs" text="The same connected platform, configured differently for each kind of healthcare organization." />
        <div className="grid3 static-grid">
          {[['Multi-specialty hospitals','OPD, IPD, laboratory, pharmacy, radiology and billing on one record, so high patient volume does not mean high confusion.'],
            ['Small & medium hospitals','A practical system your existing staff can learn quickly, with implementation and training handled by our team.'],
            ['Nursing homes','Registration, admission, ward care and billing simplified for lean teams that cannot afford administrative overhead.'],
            ['Specialty clinics','Appointment queues, consultation records and prescriptions tuned to a single-specialty practice.'],
            ['Diagnostic centers','Barcode-based sample flow, analyser-ready reporting and results that return directly to the patient record.'],
            ['Hospital groups','A consistent system across facilities, with management visibility into how each unit is performing.']]
            .map(([t, d]) => <Reveal key={t}><div className="card mini big"><h3>{t}</h3><p>{d}</p><button className="link-btn" onClick={() => page('contact')}>Discuss your setup →</button></div></Reveal>)}
        </div>
      </section>

      {/* TECHNOLOGY */}
      <section className="section pg pg-technology pg-home tech">
        <SectionHead kicker="Technology & Architecture" title="Engineered like software. Trusted like infrastructure." text="MedoNext is developed by a team with a strong software-engineering background. The platform is modular by design: departments are independent modules sharing one patient record and one database, so the system stays maintainable as your hospital grows." />
        <div className="arch">
          <div className="arch-row">{['Reception','OPD & EMR','IPD & Ward','Laboratory','Pharmacy','Billing'].map(m => <span key={m}>{m}</span>)}</div>
          <div className="arch-core"><b>MedoNext Core</b><small>One patient record · Role-based access · Connected workflows</small></div>
          <div className="arch-row">{['Reports & Analytics','Admin CMS','Demo & Lead Management','Reviews','Mobile Access'].map(m => <span key={m}>{m}</span>)}</div>
        </div>
        <div className="grid3 static-grid">
          {[['Modular architecture','Each department is a module on a shared core. New departments are added without rebuilding the system or migrating data.'],
            ['Database management','One structured database holds the patient record, so every department reads and writes the same truth — no duplicate registers to reconcile.'],
            ['Role-based security','Access is controlled by role and department, with admin-managed users, so sensitive records stay visible only to those who need them.'],
            ['Integration-ready','The platform is built on open web technology with APIs, making it practical to connect with the tools and services your hospital already uses.'],
            ['Scalable infrastructure','From a single clinic to a multi-department hospital, the same architecture scales with beds, departments and patient volume.'],
            ['Deployment flexibility','Deployment and support arrangements are discussed openly during your demo and confirmed in writing before you commit.']]
            .map(([t, d]) => <Reveal key={t}><div className="card mini big"><h3>{t}</h3><p>{d}</p><button className="card-btn" onClick={() => page('contact')}>Book a Demo →</button></div></Reveal>)}
        </div>
      </section>

      {/* WHY MEDONEXT */}
      <section className="section pg pg-why auto-cards">
        <SectionHead kicker="Why MedoNext" title="A smarter, more connected hospital platform" text="We do not sell a bundle of disconnected screens. We build one connected system, configured around your workflows, and stay with your team after go-live." />
        <div className="grid3 static-grid">
          {[['Customizable workflows','The software adapts to your hospital — not the other way around.'],
            ['Connected operations','Every department works on the same patient record, in real time.'],
            ['Centralized information','One source of truth for clinical, operational and billing data.'],
            ['Simplified management','Queues, beds, stock and collections visible without chasing registers.'],
            ['Operational visibility','Management sees performance as it happens, not at month-end.'],
            ['Implementation & support','Setup, staff training and go-live handholding by the team that built it.']]
            .map(([t, d]) => <Reveal key={t}><div className="card mini big"><h3>{t}</h3><p>{d}</p><button className="card-btn" onClick={() => page('contact')}>Book a Demo →</button></div></Reveal>)}
        </div>
      </section>

      {/* TERMS PAGE */}
      <section className="section narrow pg pg-terms">
        <SectionHead kicker="Terms & Conditions" title="Terms & Conditions" text="Welcome to MedoNext, the hospital management platform by Gour Software & Services Pvt. Ltd. By using our website or software, you accept the terms below — please read them carefully." />
        <div className="policy-grid">
          <div className="card mini big policy-card"><h3>1. Acceptance of terms</h3><p>Using MedoNext means you accept these Terms &amp; Conditions. If you do not agree, please stop using the platform.</p></div>
          <div className="card mini big policy-card"><h3>2. Our services</h3><p>MedoNext is cloud-based hospital and clinic management software covering patient registration, OPD and IPD, billing, pharmacy, laboratory, radiology and reports, provided under a written agreement for your facility.</p></div>
          <div className="card mini big policy-card"><h3>3. Your account responsibility</h3><p>You are responsible for your login credentials and all activity under your account. Use strong passwords, manage staff access carefully, and never share logins.</p></div>
          <div className="card mini big policy-card"><h3>4. Payments &amp; subscription</h3><p>MedoNext works on a subscription model, billed as per your selected plan (monthly or yearly) and written quote. Non-payment may lead to temporary suspension of the account.</p></div>
          <div className="card mini big policy-card"><h3>5. License &amp; usage</h3><p>We grant your facility a limited, non-exclusive, non-transferable license to use the software for your internal hospital operations only.</p></div>
          <div className="card mini big policy-card"><h3>6. Data &amp; privacy</h3><p>Your data remains your property. We process it only to provide and improve the service, as described in our Privacy Policy.</p></div>
          <div className="card mini big policy-card"><h3>7. Restrictions</h3><p>You may not resell, duplicate, modify or reverse-engineer any part of the software without our written permission.</p></div>
          <div className="card mini big policy-card"><h3>8. Termination</h3><p>We may suspend or terminate accounts that violate these terms, misuse the platform, or delay payments beyond the agreed period.</p></div>
          <div className="card mini big policy-card"><h3>9. Limitation of liability</h3><p>MedoNext is not liable for indirect, incidental or consequential damages arising from use of the software.</p></div>
          <div className="card mini big policy-card"><h3>10. Governing law</h3><p>These terms are governed by Indian law, and disputes fall under the jurisdiction of Indore, Madhya Pradesh.</p></div>
          <div className="card mini big policy-card"><h3>Disclaimer</h3><p>MedoNext is a software tool that supports hospital operations; it is not a medical diagnostic system. While we strive for accuracy, reports and analytics should always be verified before clinical use. Your facility remains responsible for data-entry accuracy and for compliance with applicable healthcare standards such as NABL and ICMR where relevant.</p></div>
          <div className="card mini big policy-card"><h3>Contact</h3><p>Questions about these terms: <a href="mailto:support@medonext.com">support@medonext.com</a> · +91 74899 56343.</p></div>
        </div>
      </section>


      {/* LEGACY / TRUST */}
      <section className="section pg pg-home pg-about legacy">
        <video className="legacy-video" autoPlay muted loop playsInline preload="metadata" poster="https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=1800&q=80">
          <source src="https://videos.pexels.com/video-files/8381607/8381607-hd_1920_1080_25fps.mp4" type="video/mp4" />
        </video>
        <button className="video-toggle" onClick={e => { const v = e.currentTarget.parentElement.querySelector('video'); if (v.paused) { v.play(); e.currentTarget.textContent = '❚❚ Pause video'; } else { v.pause(); e.currentTarget.textContent = '▶ Play video'; } }}>❚❚ Pause video</button>
        <div className="legacy-grid">
          <div>
            <span className="kicker">23 Years in Healthcare</span>
            <h2>Built by people who have worked with hospitals for over two decades.</h2>
            <p>Gour Software &amp; Service, Indore has been building healthcare software for 23 years. MedoNext is not a startup experiment — it is the product of two decades of sitting with receptionists, doctors, nurses, pharmacists and hospital owners, watching where paper registers fail, and engineering those exact problems away.</p>
            <p>That experience shows in the details: token queues that match how Indian OPDs actually run, billing that captures charges where care happens, and screens your existing staff can learn without stopping the hospital.</p>
            <button className="btn" onClick={() => page('about')}>Know the company →</button>
          </div>
          <div className="legacy-stats">
            <div><b>23+</b><span>Years in healthcare software</span></div>
            <div><b>500+</b><span>Doctors, hospitals &amp; clinics trust MedoNext</span></div>
            <div><b>9</b><span>Connected modules on one patient record</span></div>
            <div><b>1</b><span>System for the whole hospital</span></div>
          </div>
        </div>
      </section>

      {/* FOR PERSONAL DOCTORS */}
      <section className="section pg pg-home pg-solutions doctors auto-cards">
        <SectionHead kicker="For Personal Doctors" title="Your practice. Your patients. One simple system." text="MedoNext is not only for big hospitals. Individual doctors and personal clinics use it to run appointments, prescriptions and patient records without registers, files or a full-time receptionist." />
        <div className="grid3 static-grid">
          {[['Appointments & token queue','Patients book, tokens are issued, and your OPD queue stays visible — walk-ins and follow-ups in one list.'],
            ['30-second prescriptions','Digital prescriptions with patient history, vitals and previous treatment on the same screen while you consult.'],
            ['Complete patient history','Every visit, report and prescription saved against one record, ready at the next follow-up.'],
            ['Clinic billing, simplified','Consultation fees, procedures and receipts handled in seconds, with daily collection reports.'],
            ['Reports on your phone','Lab and radiology reports reach the patient record directly — review them from anywhere.'],
            ['Grows with your practice','Start as a personal clinic; when you expand into a nursing home or hospital, the same system grows with you.']]
            .map(([t, d]) => <Reveal key={t}><div className="card mini big"><h3>{t}</h3><p>{d}</p><button className="card-btn" onClick={() => page('contact')}>Book a Demo →</button></div></Reveal>)}
        </div>
        <Reveal className="center"><button className="btn" onClick={() => page('contact')}>Book a demo for my clinic →</button></Reveal>
      </section>

      {/* MODULE DEEP DIVE - competitor-style presentation */}
      <section className="section pg pg-home pg-features deepdive">
        <SectionHead kicker="Inside the Modules" title="How each department actually works on MedoNext" text="Not a feature list — the daily workflow of each department, the problem it removes, and how it connects to the rest of the hospital." />
        {[['OPD & EMR','The queue is the hospital\'s first impression.','Tokens, doctor-wise queues, consultation notes, e-prescriptions and test orders on one screen. The prescription reaches pharmacy and the test order reaches the lab before the patient stands up.',['Appointment & token management','Digital prescription & EMR','Follow-up reminders']],
          ['IPD & Ward','Admission to discharge, without the register chase.','Bed status, nursing notes, doctor rounds and running charges stay connected through the admission, so discharge billing is ready when the patient is — not hours later.',['Live bed & ward status','Nursing notes & rounds','Discharge summary workflow']],
          ['Laboratory','Barcode in. Report out. Straight into the record.','Samples are barcoded at collection, results are entered once, and reports return directly to the patient record for the treating doctor — no printed report hunting.',['Barcode sample tracking','Analyser-ready reporting','Abnormal result flagging']],
          ['Pharmacy','Stock, expiry and billing that agree with each other.','Prescriptions arrive from OPD/IPD, dispensing updates stock and expiry automatically, and every dispense posts to the patient bill.',['Barcode billing','Expiry & low-stock alerts','Purchase & return management']],
          ['Billing & Finance','Charges captured where care happens.','OPD/IPD billing, multi-payment, discounts and insurance workflows with audit-ready collection reports — so revenue does not leak between departments.',['OPD/IPD & package billing','Multi-payment & discounts','Collection & audit reports']]]
          .map(([t, h, d, points], i) => (
            <div className={`deep-row ${i % 2 ? 'flip' : ''}`} key={t}>
              <div className="deep-copy"><span className="kicker">{t}</span><h3>{h}</h3><p>{d}</p>
                <ul>{points.map(pt => <li key={pt}>✓ {pt}</li>)}</ul>
                <button className="link-btn" onClick={() => page('contact')}>See {t} in a live demo →</button></div>
              <div className="deep-visual"><span>{t}</span><b>{h}</b><small>MedoNext HMS · Connected workflow</small></div>
            </div>
          ))}
      </section>


      {/* BENTO FEATURES */}
      <section className="section pg pg-home bento-wrap">
        <SectionHead kicker="Why teams switch" title="Less typing. Shorter queues. Clear numbers." text="Four things hospital teams notice in the first month — measured in their daily work, not in marketing claims." />
        <div className="bento">
          <div className="bento-cell wide"><span>OPD</span><h3>Registration to prescription, one record</h3><p>Token, queue, consultation, e-prescription and test orders happen on the same patient record. Pharmacy and lab see the order before the patient reaches the counter.</p></div>
          <div className="bento-cell"><span>Billing</span><h3>Charges captured where care happens</h3><p>No charge is remembered at discharge. Every dispense, test and procedure posts to the bill as it happens.</p></div>
          <div className="bento-cell"><span>Wards</span><h3>Live bed status</h3><p>Reception, nursing and management see the same occupancy, updated the moment a bed is allotted or freed.</p></div>
          <div className="bento-cell"><span>Reports</span><h3>Numbers without the month-end chase</h3><p>Collections, occupancy and department load are visible daily — not assembled from registers later.</p></div>
          <div className="bento-cell"><span>Pharmacy</span><h3>Prescriptions reach before patients</h3><p>Stock, expiry and barcode billing update with every dispense, so peak-hour counters stay calm.</p></div>
          <div className="bento-cell wide accent"><span>Customization</span><h3>Configured around your hospital, in 23 years of practice</h3><p>Workflows, forms, roles, tariffs and reports are set up for your departments during implementation, with staff training and go-live support from the team that built it.</p><button className="btn small" onClick={() => page('contact')}>Book a Demo</button></div>
        </div>
      </section>


      {/* DETAIL PAGES (dropdown items) */}
      {DETAIL_PAGES[route] && (
        <section className="section detail-page">
          <SectionHead kicker={DETAIL_PAGES[route].kicker} title={DETAIL_PAGES[route].title} text={DETAIL_PAGES[route].text} />
          <div className="bento">
            {DETAIL_PAGES[route].points.concat([['Support from the team that built it','Training, go-live help and ongoing support from Gour Software & Service — 23 years in healthcare.']]).map((pt, i) => (
              <div className={`bento-cell ${i === 0 ? 'wide' : ''}`} key={pt[0]}><span>{DETAIL_PAGES[route].kicker}</span><h3>{pt[0]}</h3><p>{pt[1]}</p></div>
            ))}
            <div className="bento-cell accent"><span>Next step</span><h3>See it configured for your facility</h3><p>Book a personalized demo and our team will walk through this setup with your own workflows, roles and reports.</p><button className="btn small" onClick={() => page('contact')}>Book a Demo</button></div>
          </div>
        </section>
      )}

      {/* CAREERS PAGE */}
      <section className="section pg pg-careers">
        <SectionHead kicker="Careers" title="Build hospital software that hospitals actually use." text="Join Gour Software & Service, Indore. We hire people who like solving real hospital problems — OPD queues, billing, pharmacy, lab and everything in between." />
        <div className="grid3">
          {[['Full-Stack Developer', 'React, Node.js, Express & MongoDB. Build modules used by hospitals every day.', 'Indore · Full-time'],
            ['Implementation & Support Executive', 'Train hospital staff, handle go-live and support customers on call & WhatsApp.', 'Indore · Full-time'],
            ['Sales & Demo Executive', 'Give live product demos, understand hospital needs and close written quotes.', 'Indore · Full-time'],
            ['UI/UX Designer', 'Design clean hospital screens doctors and nurses can use without training manuals.', 'Indore · Full-time'],
            ['QA / Testing Executive', 'Test every module the way a busy hospital would — OPD rush, billing, pharmacy and reports.', 'Indore · Full-time'],
            ['Digital Marketing Executive', 'Run campaigns and content that help hospitals discover MedoNext.', 'Indore · Full-time']]
            .map(([t, d, m]) => <Reveal key={t}><Tilt className="card mini big"><small>{m}</small><h3>{t}</h3><p>{d}</p><a className="btn small" href={`mailto:support@medonext.com?subject=${encodeURIComponent('Application: ' + t)}`}>Apply by Email →</a></Tilt></Reveal>)}
        </div>
        <div className="careers-form">
          <div className="careers-form-side">
            <span className="dr-kicker">MedoNext Careers</span>
            <h3>Apply <span className="grad-text-light">online</span></h3>
            <p>We are not just hiring — we are investing in people who want to make a difference. If you are passionate, curious and ready to grow, you will fit right in.</p>
            <ul>
              <li>✓ Build software hospitals use every day</li>
              <li>✓ Learn from a team with 23 years in healthcare</li>
              <li>✓ Developers, designers, marketers &amp; consultants</li>
              <li>✓ Indore office · Support 10 AM – 7 PM IST</li>
            </ul>
            <p className="careers-note">Fill the form and our team will reach out. Prefer email? <a href="mailto:support@medonext.com">support@medonext.com</a></p>
          </div>
          <div className="careers-form-frame">
            <iframe title="MedoNext Careers Application Form" src="https://docs.google.com/forms/d/e/1FAIpQLSe_HTEaeOXcyZwffLEj3my_aI50Ds6JB1A3AvaALiAmKt2xeA/viewform?embedded=true" loading="lazy">Loading…</iframe>
          </div>
        </div>
        <Reveal className="center"><p>Don't see your role? Write to <a href="mailto:support@medonext.com">support@medonext.com</a> with your resume.</p></Reveal>
      </section>



      {/* EXTRA POLICY PAGES */}
      {POLICY_PAGES[route] && (
        <section className="section pg policy-page">
          <SectionHead kicker={POLICY_PAGES[route].kicker} title={<span className="big-heading">{POLICY_PAGES[route].title}</span>} text={POLICY_PAGES[route].intro} />
          <div className="policy-hero-img"><img src={POLICY_PAGES[route].img} alt={POLICY_PAGES[route].title} /></div>
          <p className="policy-lead">{POLICY_PAGES[route].lead}</p>
          <div className="policy-grid">
            {POLICY_PAGES[route].cards.map(([h, t]) => <div className="card mini big policy-card" key={h}><h3>{h}</h3><p>{t}</p></div>)}
          </div>
          <div className="policy-contact card mini big">
            <h3>Questions? Talk to our team</h3>
            <p>Support hours 10 AM – 7 PM (IST), Monday to Friday · <a href="mailto:support@medonext.com">support@medonext.com</a> · <a href="tel:+917489956343">+91 74899 56343</a></p>
            <button className="card-btn" onClick={() => page('contact')}>Book a Demo →</button>
          </div>
        </section>
      )}

      {/* PRIVACY PAGE */}
      <section className="section narrow pg pg-privacy">
        <SectionHead kicker="Privacy Policy" title="Privacy Policy" text="Your privacy matters to us. This page explains, in plain words, what information MedoNext collects, why we collect it, and the choices you have." />
        <div className="policy-grid">
          <div className="card mini big policy-card"><h3>Your consent</h3><p>By using our website or software, you agree to the practices described here. If anything is unclear, write to us before sharing information.</p></div>
          <div className="card mini big policy-card"><h3>What we collect</h3><p>When you contact us or book a demo, we may collect your name, hospital or clinic name, phone, email and city. When your facility uses MedoNext, authorised users enter operational and patient data needed to run the hospital. We always make clear why a detail is being asked.</p></div>
          <div className="card mini big policy-card"><h3>How we use it</h3><p>To run and improve our website and software, respond to your enquiries, set up demos, train and support your team, send service updates, and keep the platform secure. We do not sell personal information.</p></div>
          <div className="card mini big policy-card"><h3>Patient records belong to you</h3><p>Patient records belong to the hospital and the patient. MedoNext processes this data only to provide the service, with role-based access controlling who can see what.</p></div>
          <div className="card mini big policy-card"><h3>Log files</h3><p>Like most websites, our servers keep standard logs — IP address, browser type, pages visited and time stamps — used for security, analytics and troubleshooting. These logs are not used to identify individual visitors.</p></div>
          <div className="card mini big policy-card"><h3>Cookies</h3><p>We use cookies to remember preferences and understand how the website is used. You can disable cookies in your browser settings; some features may then work differently.</p></div>
          <div className="card mini big policy-card"><h3>Third-party services</h3><p>Some features connect with third-party services (for example messaging or payment tools your hospital chooses). Their own privacy policies apply to data shared with them, and we have no control over their cookies or practices.</p></div>
          <div className="card mini big policy-card"><h3>Your data rights</h3><p>You may ask us to access, correct, update or delete your personal information, restrict how it is processed, or object to its use. Write to us and we will respond within one month.</p></div>
          <div className="card mini big policy-card"><h3>Children's privacy</h3><p>Our services are meant for healthcare facilities and professionals. We do not knowingly collect personal information from children under 13; if you believe a child has shared data with us, contact us and we will remove it.</p></div>
          <div className="card mini big policy-card"><h3>Data security</h3><p>Encrypted connections, role-based access, activity monitoring and automated backups protect your information.</p></div>
          <div className="card mini big policy-card"><h3>Updates to this policy</h3><p>We may update this Privacy Policy as our services and legal requirements change. The latest version will always be available on this page, and continued use of MedoNext means you accept the updated policy.</p></div>
          <div className="card mini big policy-card"><h3>Contact</h3><p>Questions about privacy: <a href="mailto:support@medonext.com">support@medonext.com</a> · +91 74899 56343 · Gour Software &amp; Services Pvt. Ltd., Indore.</p></div>
        </div>
      </section>

      <footer className="big-footer">
        <div className="footer-name" aria-hidden="true">MedoNext</div>
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo"><img className="brand-logo footer-logo" src={LOGO} alt="MedoNext" /></div>
            <p>One patient. One record. One hospital, in control.</p>
            <div className="socials">
              <a href="mailto:support@medonext.com" aria-label="Email">✉</a>
              <a href="tel:+917489956343" aria-label="Call">☎</a>
              <a href="https://wa.me/917489956343" target="_blank" rel="noreferrer" aria-label="WhatsApp">◉</a>
              <a href="#demo" onClick={e => { e.preventDefault(); go('demo'); }} aria-label="Book a demo">↗</a>
            </div>
          </div>
          <div>
            <h4>ABOUT</h4>
            <button onClick={() => go('about')}>About Us</button>
            <button onClick={() => go('modules')}>Modules</button>
            <button onClick={() => go('journey')}>Patient Journey</button>
            <button onClick={() => go('faq')}>FAQ</button>
          </div>
          <div>
            <h4>COMPANY</h4>
            <button onClick={() => go('products')}>Our Products</button>
            <button onClick={() => go('team')}>Our Team</button>
            <button onClick={() => go('reviews')}>Reviews</button>
            <button onClick={() => go('demo')}>Book a Live Demo</button>
            <button onClick={() => go('demo')}>Get a Written Quote</button>
          </div>
          <div>
            <h4>LEGAL</h4>
            <button onClick={() => page('privacy')}>Privacy Policy</button>
            <button onClick={() => page('terms')}>Terms &amp; Conditions</button>
            <button onClick={() => page('cancellation-refund')}>Cancellation &amp; Refund</button>
            <button onClick={() => page('cookie-policy')}>Cookie Policy</button>
            <button onClick={() => page('data-processing')}>Data Processing Agreement</button>
            <button onClick={() => page('acceptable-use')}>Acceptable Use Policy</button>
            <a href="#admin">Admin Login</a>
          </div>
          <div>
            <h4>CONTACT</h4>
            <p>Support: Mon–Fri, 10am–7pm<br /><a href="tel:+917489956343">+91 74899 56343</a></p>
            <p><a href="mailto:support@medonext.com">support@medonext.com</a></p>
            <p>Gour Software &amp; Service,<br />Indore, Madhya Pradesh</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} MedoNext HMS · Gour Software &amp; Service</span>
          <span>Patient records are shared only with consent. Demo details are used only to contact you about your demo.</span>
        </div>
      </footer>
    </div>
  );
}

function DemoForm() {
  const [form, setForm] = useState({ name: '', hospital: '', phone: '', email: '', city: '', facilitySize: '', interest: 'MedoNext HMS', preferredTime: '', message: '', consent: false });
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('');
    try { const d = await api('/leads', { method: 'POST', body: JSON.stringify(form) }); setMsg('✓ ' + (d.message || 'Demo request submitted successfully. Our team will call you soon.')); setForm({ name: '', hospital: '', phone: '', email: '', city: '', facilitySize: '', interest: 'MedoNext HMS', preferredTime: '', message: '', consent: false }); }
    catch (err) {
      const saved = JSON.parse(localStorage.getItem('medonext_leads_backup') || '[]'); saved.push(form);
      localStorage.setItem('medonext_leads_backup', JSON.stringify(saved));
      setMsg(`${err.message} (saved in your browser as backup)`);
    } finally { setBusy(false); }
  };
  return (
    <Reveal><form className="form card" onSubmit={submit}>
      <h3>Book your free demo</h3><small>Saved to the MedoNext CMS lead list (MongoDB via Express API).</small>
      <label>Full name *<input required value={form.name} onChange={set('name')} placeholder="Your name" /></label>
      <label>Hospital / clinic name *<input required value={form.hospital} onChange={set('hospital')} placeholder="Facility name" /></label>
      <div className="row">
        <label>Mobile / WhatsApp *<input required inputMode="numeric" value={form.phone} onChange={set('phone')} placeholder="10-digit mobile" /></label>
        <label>Email<input type="email" value={form.email} onChange={set('email')} placeholder="you@hospital.com" /></label>
      </div>
      <div className="row">
        <label>City<input value={form.city} onChange={set('city')} /></label>
        <label>Facility size<select value={form.facilitySize} onChange={set('facilitySize')}><option value="">Select</option><option>Clinic</option><option>Up to 50 beds</option><option>51–150 beds</option><option>151–300 beds</option><option>300+ beds</option></select></label>
      </div>
      <div className="row">
        <label>I am interested in<select value={form.interest} onChange={set('interest')}><option>MedoNext HMS</option><option>Laboratory</option><option>Pharmacy</option><option>Clinic Management</option><option>Blood Bank</option><option>Smart HR</option></select></label>
        <label>Preferred demo date &amp; time<input type="datetime-local" value={form.preferredTime} onChange={set('preferredTime')} min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)} /></label>
      </div>
      <label>Anything we should prepare?<textarea rows="3" value={form.message} onChange={set('message')} /></label>
      <label className="check"><input type="checkbox" checked={form.consent} onChange={set('consent')} /> I agree to be contacted about this demo request. *</label>
      {msg && <p className="form-msg">{msg}</p>}
      <button className="btn full" disabled={busy}>{busy ? 'Saving…' : 'Request my demo →'}</button>
    </form></Reveal>
  );
}

function ReviewForm() {
  const [form, setForm] = useState({ name: '', role: '', facilityType: '', rating: 5, message: '' });
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: k === 'rating' ? Number(e.target.value) : e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try { const d = await api('/reviews', { method: 'POST', body: JSON.stringify(form) }); setMsg('✓ ' + (d.message || 'Review submitted successfully. It will appear after admin approval.')); setForm({ name: '', role: '', facilityType: '', rating: 5, message: '' }); }
    catch (err) { setMsg(err.message); }
  };
  return (
    <Reveal><form className="form card review-form" onSubmit={submit}>
      <h3>Write a review</h3><small>Admin approval ke baad hi site par live hoga.</small>
      <div className="row">
        <label>Your name *<input required value={form.name} onChange={set('name')} /></label>
        <label>Your role<input value={form.role} onChange={set('role')} placeholder="Doctor / Administrator…" /></label>
      </div>
      <div className="row">
        <label>Rating *<select value={form.rating} onChange={set('rating')}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}</select></label>
        <label>Facility type<input value={form.facilityType} onChange={set('facilityType')} placeholder="Hospital / Clinic / Lab…" /></label>
      </div>
      <label>Your review *<textarea required minLength="10" rows="3" value={form.message} onChange={set('message')} /></label>
      {msg && <p className="form-msg">{msg}</p>}
      <button className="btn">Submit for approval</button>
    </form></Reveal>
  );
}

/* ---------------- ADMIN ---------------- */
function Admin() {
  const [token, setToken] = useState(localStorage.getItem('medonext_token'));
  const [creds, setCreds] = useState({ email: 'admin@medonext.com', password: '' });
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState('reviews');
  const [stats, setStats] = useState(null);
  const [leads, setLeads] = useState([]); const [reviews, setReviews] = useState([]); const [content, setContent] = useState([]);
  const [draft, setDraft] = useState({ type: 'module', title: '', subtitle: '', description: '', image: '', order: 99 });
  const [ops, setOps] = useState(null);
  const [checkin, setCheckin] = useState({ patient: '', unitCode: '4N', room: '', clinician: '', time: '', status: 'Checked in' });
  const [showCheckin, setShowCheckin] = useState(false);
  const [unitFilter, setUnitFilter] = useState('All units');

  const load = async () => {
    try {
      const [s, l, r, c, o] = await Promise.all([api('/admin/stats'), api('/admin/leads'), api('/admin/reviews'), api('/admin/content'), api('/admin/operations')]);
      setStats(s); setLeads(l); setReviews(r); setContent(c); setOps(o);
    } catch (e) { setMsg(e.message); }
  };
  useEffect(() => { if (token) load(); }, [token]);

  const login = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      const d = await api('/auth/login', { method: 'POST', body: JSON.stringify(creds) });
      localStorage.setItem('medonext_token', d.token); setToken(d.token);
    } catch (err) { setMsg(err.message); }
  };
  const logout = () => { localStorage.removeItem('medonext_token'); setToken(null); };
  const act = async (fn) => { try { await fn(); await load(); } catch (e) { setMsg(e.message); } };

  if (!token) return (
    <div className="site admin-login">
      <div className="bg-orbs"><i /><i /><i /></div>
      <a className="logo" href="#home"><img className="brand-logo" src={LOGO} alt="MedoNext" /></a>
      <Tilt className="card form login-card">
        <h2>Admin Login</h2><p>Manage demo leads, reviews and every 3D content card.</p>
        <form onSubmit={login}>
          <label>Email<input type="email" required value={creds.email} onChange={e => setCreds({ ...creds, email: e.target.value })} /></label>
          <label>Password<input type="password" required value={creds.password} onChange={e => setCreds({ ...creds, password: e.target.value })} placeholder="Admin password" /></label>
          {msg && <p className="form-msg error">{msg}</p>}
          <button className="btn full">Login to CMS →</button>
        </form>
        <small>Only authorised MedoNext administrators can sign in here.</small>
      </Tilt>
    </div>
  );

  return (
    <div className="site admin">
      <header className="nav static">
        <a className="logo" href="#home"><img className="brand-logo" src={LOGO} alt="MedoNext" /> <span>Admin CMS</span></a>
        <nav className="open"><a href="#home">View website</a><button className="btn small ghost" onClick={logout}>Logout</button></nav>
      </header>
      <div className="ops-layout">
        <aside className="ops-side">
          <b>▦ MedoNext</b><small>General Hospital</small>
          {[['reviews','★ Reviews'],['content','✚ Add 3D Card']].map(([t,l]) => <button key={l} className={tab===t?'active':''} onClick={() => setTab(t)}>{l}</button>)}
          <a href="#home">← View website</a>
        </aside>
        <div className="ops-main">
      <div className="ops-head"><div><h1>Admin Dashboard</h1>
      <p className="note">{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} &nbsp;|&nbsp; Day Shift (07:00 – 19:00) &nbsp;|&nbsp; Database: {stats?.database || '…'}</p></div>
      <div className="ops-actions"><button className="btn small" onClick={() => {
        const esc = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
        const rows = [['Demo Leads'],['Name','Hospital','Phone','Email','City','Facility Size','Interest','Preferred Time','Message','Status','Date'],
          ...leads.map(l => [l.name,l.hospital,l.phone,l.email,l.city,l.facilitySize,l.interest,l.preferredTime,l.message,l.status,l.createdAt]),
          [],['Reviews'],['Name','Role','Facility','Rating','Message','Live'],
          ...reviews.map(r => [r.name,r.role,r.facilityType,r.rating,r.message,r.approved ? 'Live' : 'Draft'])];
        const blob = new Blob(['\ufeff' + rows.map(r => r.map(esc).join(',')).join('\n')], { type: 'application/vnd.ms-excel' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'medonext-leads-reviews.xls'; a.click(); URL.revokeObjectURL(a.href);
      }}>⬇ Download Excel</button></div></div>
      {msg && <p className="form-msg error">{msg}</p>}
      {stats && <div className="stats">
        {[['Total leads', stats.leads], ['New leads', stats.newLeads], ['Reviews', stats.reviews], ['Pending reviews', stats.pendingReviews], ['Content cards', stats.content]]
          .map(([l, n]) => <div className="stat" key={l}><b>{n}</b><span>{l}</span></div>)}
      </div>}
      <p className="note">Database: {stats?.database || '…'} {stats?.database === 'demo-memory' && '— set MONGO_URI in server/.env + run npm run seed for permanent Mongoose storage.'}</p>


      {tab === 'reviews' && <div className="admin-grid">{reviews.map(r => <div className="card mini" key={r._id}>
        <div className="stars">{'★'.repeat(r.rating)}</div><p>“{r.message}”</p><h3>{r.name}</h3><small>{r.role} · {r.approved ? 'Live' : 'Draft — pending approval'}</small>
        <div className="cta"><button className="btn small" onClick={() => act(() => api(`/admin/reviews/${r._id}`, { method: 'PATCH', body: JSON.stringify({ approved: !r.approved }) }))}>{r.approved ? 'Unpublish' : 'Approve & publish'}</button>
        <button className="danger" onClick={() => act(() => api(`/admin/reviews/${r._id}`, { method: 'DELETE' }))}>Delete</button></div></div>)}</div>}

      {tab === 'content' && <>
        <form className="form card" onSubmit={e => { e.preventDefault(); act(async () => { await api('/admin/content', { method: 'POST', body: JSON.stringify(draft) }); setDraft({ ...draft, title: '', subtitle: '', description: '', image: '' }); }); }}>
          <h3>Add a new 3D card</h3>
          <div className="row">
            <label>Type<select value={draft.type} onChange={e => setDraft({ ...draft, type: e.target.value })}>{['module', 'product', 'team', 'hospital', 'gallery', 'feature'].map(t => <option key={t}>{t}</option>)}</select></label>
            <label>Title *<input required value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} /></label>
          </div>
          <div className="row">
            <label>Subtitle<input value={draft.subtitle} onChange={e => setDraft({ ...draft, subtitle: e.target.value })} /></label>
            <label>Image URL<input value={draft.image} onChange={e => setDraft({ ...draft, image: e.target.value })} placeholder="https://…" /></label>
          </div>
          <label>Description<textarea rows="2" value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} /></label>
          <button className="btn">Add card</button>
        </form>
        <div className="admin-grid">{content.map(c => <div className="card mini" key={c._id}>
          {c.image && <img className="thumb" src={c.image} alt="" onError={e => e.currentTarget.remove()} />}
          <small>{c.type}</small><h3>{c.title}</h3><p>{c.description}</p>
          <button className="danger" onClick={() => act(() => api(`/admin/content/${c._id}`, { method: 'DELETE' }))}>Delete card</button>
        </div>)}</div>
      </>}
        </div>
      </div>
    </div>
  );
}
