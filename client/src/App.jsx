import React, { useEffect, useMemo, useRef, useState } from 'react';
import fallback from './fallback.json';

const API = import.meta.env.VITE_API_URL || '/api';
const DASH = 'https://advance.softy.care/assets/real/Medonext-HMS-dashboard-1-e1760608856179.png';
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
  ['Can we start with a few modules?', 'Yes. Switch on the modules your departments will actually use — OPD, IPD, pharmacy, lab, billing and more — and grow from there.']
];

function SectionHead({ kicker, title, text }) {
  return <Reveal className="head"><span className="kicker">{kicker}</span><h2>{title}</h2>{text && <p>{text}</p>}</Reveal>;
}

function ImageCard({ item, tall }) {
  return (
    <Tilt className={`card image-card ${tall ? 'tall' : ''}`}>
      <div className="card-img"><img src={item.image} alt={item.title} loading="lazy" onError={e => { e.currentTarget.style.display = 'none'; }} /></div>
      <div className="card-body layer">
        {item.subtitle && <small>{item.subtitle}</small>}
        <h3>{item.title}</h3>
        {item.description && <p>{item.description}</p>}
      </div>
    </Tilt>
  );
}

export default function App() {
  const [route, setRoute] = useState(location.hash.replace('#', '') || 'home');
  const [content, setContent] = useState(fallback.content);
  const [reviews, setReviews] = useState(fallback.reviews);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onHash = () => { setRoute(location.hash.replace('#', '') || 'home'); setMenu(false); window.scrollTo({ top: 0 }); };
    addEventListener('hashchange', onHash);
    api('/content').then(d => Array.isArray(d) && d.length && setContent(d)).catch(() => {});
    api('/reviews').then(d => Array.isArray(d) && d.length && setReviews(d)).catch(() => {});
    return () => removeEventListener('hashchange', onHash);
  }, []);

  const by = (type) => content.filter(c => c.type === type).sort((a, b) => (a.order || 0) - (b.order || 0));
  const go = (id) => { location.hash = 'home'; setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 60); };

  if (route === 'admin') return <Admin />;

  return (
    <div className="site">
      <div className="bg-orbs"><i /><i /><i /></div>
      <header className="nav">
        <a className="logo" href="#home"><span className="logo-mark">M+</span> MedoNext <small>HMS</small></a>
        <button className="burger" onClick={() => setMenu(!menu)} aria-label="Menu">☰</button>
        <nav className={menu ? 'open' : ''}>
          <button onClick={() => go('about')}>About</button>
          <button onClick={() => go('modules')}>Modules</button>
          <button onClick={() => go('journey')}>Journey</button>
          <button onClick={() => go('products')}>Products</button>
          <button onClick={() => go('reviews')}>Reviews</button>
          <button onClick={() => go('faq')}>FAQ</button>
          <a href="#admin">Admin Login</a>
          <button className="btn small" onClick={() => go('demo')}>Book a Live Demo</button>
        </nav>
      </header>

      {/* HERO */}
      <section className="hero">
        <Reveal className="hero-copy">
          <span className="pill">MedoNext HMS · ABDM Enabled workflow · Made in Indore</span>
          <h1>Hospital chalana ab<br /><em>ek screen se asaan.</em></h1>
          <p>Patient aaye, ilaaj ho, report mile, dawa mile, bill bane aur discharge ho — MedoNext har department ko ek hi patient record se jod deta hai. Staff ka kaam halka, patient ki line chhoti, management ki nazar har jagah.</p>
          <div className="cta">
            <button className="btn" onClick={() => go('demo')}>Book a Live Demo →</button>
            <button className="btn ghost" onClick={() => go('modules')}>Explore the System</button>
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
      <section className="marquee-wrap">
        <p>Trusted by 500+ doctors, hospitals and clinics</p>
        <div className="marquee"><div className="track">
          {[...by('hospital'), ...by('hospital')].map((h, i) => (
            <div className="logo-card" key={i}><img src={h.image} alt={h.title} loading="lazy" onError={e => e.currentTarget.remove()} /><span>{h.title}</span></div>
          ))}
        </div></div>
      </section>


      {/* ABOUT / WHY MEDONEXT */}
      <section id="about" className="section">
        <SectionHead kicker="About MedoNext" title="MedoNext hi kyun? Kyunki hospital kagaz se nahi, system se chalta hai" text="Gour Software & Service, Indore dwara banaya gaya MedoNext HMS Indian hospitals ki asal problems samajhta hai — bheed bhari OPD, khoi hui reports, billing me gadbad aur departments ke beech taal-mel ki kami." />
        <div className="grid3">
          {[['Ek patient, ek hi file', 'Naam ek baar likha, kaam har jagah hua. Reception se discharge tak wahi record chalta hai — na dobara typing, na file dhundhne ki tension.'],
            ['OPD ki line, ab system ke haath', 'Token, doctor ki queue aur appointment — sab system sambhalta hai. Patient kam rukta hai, bill me ek bhi charge chhoot-ta nahi.'],
            ['Owner ko har pal ki khabar', 'Kitne patient aaye, kitne bed bhare, kitni collection hui, kaunsi report ruki hai — dashboard par sab live, chahe aap hospital me ho ya ghar par.'],
            ['Doctor ka time, ilaaj par', 'History dekho, prescription likho, test order karo — ek screen, teen kaam. Computer se ladne ka time khatam, patient ko dene ka time shuru.'],
            ['Hospital ab jeb me bhi', 'Doctor, patient aur management — teeno ke liye mobile app. Appointment, report, reminder aur approval, sab phone par.'],
            ['Data surakshit, niyam pure', 'Kisne kya dekha, sab record me. ABHA/ABDM workflow aur cloud backup ke saath data bhi safe, compliance bhi complete.']]
            .map(([t, d], i) => <Reveal key={t} delay={(i % 3) * 80}><Tilt className="card mini big"><span className="step-no">0{i + 1}</span><h3>{t}</h3><p>{d}</p></Tilt></Reveal>)}
        </div>
      </section>


      {/* IMPACT — Sheryians-style big heading + tall image cards */}
      <section className="section impact">
        <Reveal className="impact-head">
          <span className="impact-tag">IMPACT</span>
          <h2>How We Are Doing It Faster<br />And Better Than Others!</h2>
        </Reveal>
        <div className="impact-grid">
          {by('gallery').map((g, i) => (
            <Reveal key={g._id || g.title} delay={i * 100} className={i === 1 ? 'impact-mid' : ''}>
              <Tilt className="impact-card">
                <img src={g.image} alt={g.title} loading="lazy" onError={e => e.currentTarget.remove()} />
                <span className="impact-arrow">↗</span>
                <div className="impact-caption"><h3>{g.title}</h3><p>{g.description}</p></div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      {/* MODULES */}
      <section id="modules" className="section">
        <SectionHead kicker="Modules" title="Har department apna kaam kare, jaankari sabko mile" text="Nau modules, lekin record ek hi. Doctor ne prescription likha to pharmacy ko mil gaya, test order hua to lab ko mil gaya, charge laga to billing me aa gaya — bina kisi ko dobara type kiye." />
        <div className="grid3">{by('module').map((m, i) => <Reveal key={m._id || m.title} delay={(i % 3) * 80}><ImageCard item={m} /></Reveal>)}</div>
      </section>

      {/* PATIENT JOURNEY */}
      <section id="journey" className="section">
        <SectionHead kicker="Patient Journey" title="Patient ke saath-saath, poore hospital ka safar" text="Scroll karte jao aur dekho — ek patient reception se discharge tak kaise bina ruke, bina kagaz khoye, har department se guzarta hai." />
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
        <div className="stats">
          {[['OPD visits today (sample)', 248, ''], ['Bed occupancy (sample)', 76, '%'], ['Lab reports pending (sample)', 18, ''], ['Doctors & facilities', 500, '+']].map(([l, n, s]) => (
            <Reveal key={l}><div className="stat"><b><Counter to={n} suffix={s} /></b><span>{l}</span></div></Reveal>
          ))}
        </div>
      </section>


      {/* COMMAND CENTER + AI */}
      <section className="section split">
        <Reveal><Tilt className="card command">
          <small>Command Center · Sample data</small><h3>Your whole hospital, on one screen.</h3>
          <div className="kpis">
            <div><span>OPD visits</span><b>248</b></div><div><span>Occupancy</span><b>76%</b></div>
            <div><span>Reports pending</span><b>18</b></div><div><span>Collections</span><b>₹2.45L</b></div>
          </div>
          <div className="bars">{[35, 55, 42, 70, 62, 88, 76, 95].map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${i * 120}ms` }} />)}</div>
          <p>AI drafts. Your team decides — every AI-assisted draft waits for human approval.</p>
        </Tilt></Reveal>
        <div>
          <SectionHead kicker="AI + Automation" title="AI kaam karega, faisla doctor karega" text="Dohrane wala kaam machine ke zimme, ilaaj ka faisla insaan ke haath. Isi soch se MedoNext ka automation bana hai." />
        </div>
      </section>

      {/* COMPLIANCE */}
      <section className="section">
        <SectionHead kicker="Trust & Compliance" title="ABHA se shuruaat, consent se sharing" text="Compliance sirf certificate ki deewar nahi hai — ye roz ke kaam ka tareeka hai. ABDM Enabled flow, HIPAA, HL7, NABH aur JCI aligned process, demo me sab verify karke dikhayenge." />
        <div className="grid3">
          {[['Register & link ABHA', 'ABHA creation and linking at registration, so the record starts connected from the first visit.'],
            ['Consent before sharing', 'Records move only with patient consent. Role-based access decides who sees what.'],
            ['Share the record', 'Digital records travel with the patient across departments and follow-up visits.']]
            .map(([t, d], i) => <Reveal key={t} delay={i * 80}><Tilt className="card mini big"><span className="step-no">0{i + 1}</span><h3>{t}</h3><p>{d}</p></Tilt></Reveal>)}
        </div>
      </section>

      {/* PRODUCTS + GALLERY */}
      <section id="products" className="section">
        <SectionHead kicker="Product Family" title="Chhoti clinic ho ya bada hospital — sabke liye kuch hai" text="Gour Software & Service, Indore ke 20 saal ke tajurbe se bana product parivaar — HMS, Laboratory, Pharmacy, Clinic, Blood Bank aur Smart HR." />
        <div className="grid3">{by('product').map((p, i) => <Reveal key={p._id || p.title} delay={(i % 3) * 80}><ImageCard item={p} /></Reveal>)}</div>
        <div className="grid2 gallery">{by('gallery').map((g, i) => <Reveal key={g._id || g.title} delay={(i % 2) * 80}><ImageCard item={g} tall /></Reveal>)}</div>
      </section>


      {/* IMPLEMENTATION */}
      <section className="section">
        <SectionHead kicker="Implementation" title="Software lagana asaan hai, chalana hum sikha denge" text="Sirf install karke gayab nahi hote. Setup, staff training aur go-live ke baad ka support — taaki software almari me nahi, roz ke kaam me chale." />
        <div className="grid4">
          {[['1 · Understand', 'We study your beds, departments, billing flow and current registers or software.'],
            ['2 · Configure', 'Modules, users, roles, charges, pharmacy stock and lab tests are set up for your hospital.'],
            ['3 · Train', 'Reception, doctors, nurses, pharmacy, lab and billing staff get role-wise hands-on training.'],
            ['4 · Go live & support', 'Go-live handholding, phone/WhatsApp support and regular updates after launch.']]
            .map(([t, d], i) => <Reveal key={t} delay={i * 70}><Tilt className="card mini big"><h3>{t}</h3><p>{d}</p></Tilt></Reveal>)}
        </div>
      </section>

      {/* PRICING */}
      <section className="section">
        <SectionHead kicker="Pricing" title="Daam wahi, jo aapke hospital ke hisaab se bane" text="Page par hawa-hawai rate nahi likhte. Aapki keemat teen cheezon se banti hai aur likhit me milti hai — demo me khul kar baat hogi." />
        <div className="grid3">
          {[['Beds & facility size', 'A small nursing home and a large multi-specialty hospital do not need the same setup.'],
            ['Departments & modules', 'Switch on only the modules your departments will actually use.'],
            ['Deployment & support', 'Deployment model, implementation, training and support confirmed in the demo.']]
            .map(([t, d], i) => <Reveal key={t} delay={i * 80}><Tilt className="card mini big"><small>Driver {i + 1}</small><h3>{t}</h3><p>{d}</p></Tilt></Reveal>)}
        </div>
        <Reveal className="center"><button className="btn" onClick={() => go('demo')}>Get my written quote →</button></Reveal>
      </section>

      {/* TEAM */}
      <section id="team" className="section">
        <SectionHead kicker="Team" title="Parday ke peeche ke log" text="Board members se lekar developer aur sales team tak — MedoNext ke peeche asal log hain, jinse aap baat kar sakte hain." />
        <div className="grid4">
          {by('team').map((t, i) => (
            <Reveal key={t._id || t.title} delay={(i % 4) * 70}><Tilt className="card team-card">
              <img src={t.image} alt={t.title} loading="lazy" onError={e => e.currentTarget.remove()} />
              <div className="layer"><h3>{t.title}</h3><p>{t.subtitle}</p></div>
            </Tilt></Reveal>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section id="reviews" className="section">
        <SectionHead kicker="Reviews" title="Jinke hospital me chalta hai, unhi ki zubaani" text="Har review pehle admin ke paas jata hai, approval ke baad hi site par dikhta hai — taaki jo padho, wahi sach ho." />
        <div className="grid3">
          {reviews.map((r, i) => <Reveal key={r._id || i} delay={(i % 3) * 80}><Tilt className="card mini big">
            <div className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
            <p>“{r.message}”</p><h3>{r.name}</h3><small>{r.role} · {r.facilityType}</small>
          </Tilt></Reveal>)}
        </div>
        <ReviewForm />
      </section>

      {/* FAQ */}
      <section id="faq" className="section narrow">
        <SectionHead kicker="FAQ" title="Sawaal seedhe, jawaab bhi seedhe" />
        {faqs.map(([q, a]) => <Reveal key={q}><details className="faq"><summary>{q}</summary><p>{a}</p></details></Reveal>)}
      </section>

      {/* DEMO */}
      <section id="demo" className="section split demo">
        <div>
          <SectionHead kicker="Book a Demo" title="Apne hospital ko MedoNext par chalte hue dekho" text="Bas apni facility ke baare me thoda batao. Hum aapke hi workflow par — reception se discharge tak — live demo denge aur keemat likhit me samjhayenge." />
          <ol className="next-steps">
            <li><b>We call you</b> to understand beds, departments and your current system.</li>
            <li><b>30-minute walkthrough</b> with your workflow on screen, not a generic tour.</li>
            <li><b>Written quote</b> based on beds, modules and deployment — no obligation.</li>
          </ol>
          <p className="contact">Prefer to talk first? <a href="mailto:support@medonext.com">support@medonext.com</a> · <a href="tel:+917489956343">+91 74899 56343</a> (Mon–Fri, 10am–7pm)<br />Gour Software & Service, Indore</p>
        </div>
        <DemoForm />
      </section>

      <footer className="big-footer">
        <div className="footer-name" aria-hidden="true">MedoNext</div>
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo"><span className="logo-mark">M+</span> MedoNext <small>HMS</small></div>
            <p>Ek patient, ek record — aur poora hospital aapke control me.</p>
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
            <a href="#admin">Admin Login</a>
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
    try { const d = await api('/leads', { method: 'POST', body: JSON.stringify(form) }); setMsg(d.message); e.target.reset(); }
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
        <label>Preferred demo time<input value={form.preferredTime} onChange={set('preferredTime')} placeholder="e.g. Tomorrow 11am" /></label>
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
    try { const d = await api('/reviews', { method: 'POST', body: JSON.stringify(form) }); setMsg(d.message); e.target.reset(); }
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
  const [tab, setTab] = useState('leads');
  const [stats, setStats] = useState(null);
  const [leads, setLeads] = useState([]); const [reviews, setReviews] = useState([]); const [content, setContent] = useState([]);
  const [draft, setDraft] = useState({ type: 'module', title: '', subtitle: '', description: '', image: '', order: 99 });

  const load = async () => {
    try {
      const [s, l, r, c] = await Promise.all([api('/admin/stats'), api('/admin/leads'), api('/admin/reviews'), api('/admin/content')]);
      setStats(s); setLeads(l); setReviews(r); setContent(c);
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
      <a className="logo" href="#home"><span className="logo-mark">M+</span> MedoNext HMS</a>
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
        <a className="logo" href="#home"><span className="logo-mark">M+</span> MedoNext CMS</a>
        <nav className="open"><a href="#home">View website</a><button className="btn small ghost" onClick={logout}>Logout</button></nav>
      </header>
      <h1>Admin Dashboard</h1>
      {msg && <p className="form-msg error">{msg}</p>}
      {stats && <div className="stats">
        {[['Total leads', stats.leads], ['New leads', stats.newLeads], ['Reviews', stats.reviews], ['Pending reviews', stats.pendingReviews], ['Content cards', stats.content]]
          .map(([l, n]) => <div className="stat" key={l}><b>{n}</b><span>{l}</span></div>)}
      </div>}
      <p className="note">Database: {stats?.database || '…'} {stats?.database === 'demo-memory' && '— set MONGO_URI in server/.env + run npm run seed for permanent Mongoose storage.'}</p>
      <div className="tabs">{['leads', 'reviews', 'content'].map(t => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>

      {tab === 'leads' && <div className="table-wrap"><table><thead><tr><th>Name</th><th>Hospital</th><th>Phone</th><th>City</th><th>Interest</th><th>Status</th><th></th></tr></thead>
        <tbody>{leads.map(l => <tr key={l._id}><td>{l.name}<br /><small>{l.email}</small></td><td>{l.hospital}<br /><small>{l.facilitySize}</small></td><td>{l.phone}</td><td>{l.city}</td><td>{l.interest}<br /><small>{l.message}</small></td>
          <td><select value={l.status} onChange={e => act(() => api(`/admin/leads/${l._id}`, { method: 'PATCH', body: JSON.stringify({ status: e.target.value }) }))}>
            {['new', 'contacted', 'demo-scheduled', 'closed'].map(s => <option key={s}>{s}</option>)}</select></td>
          <td><button className="danger" onClick={() => act(() => api(`/admin/leads/${l._id}`, { method: 'DELETE' }))}>Delete</button></td></tr>)}
          {!leads.length && <tr><td colSpan="7">No demo leads yet. Submit the Book a Demo form on the website.</td></tr>}</tbody></table></div>}

      {tab === 'reviews' && <div className="grid3">{reviews.map(r => <div className="card mini" key={r._id}>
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
        <div className="grid3">{content.map(c => <div className="card mini" key={c._id}>
          {c.image && <img className="thumb" src={c.image} alt="" onError={e => e.currentTarget.remove()} />}
          <small>{c.type}</small><h3>{c.title}</h3><p>{c.description}</p>
          <button className="danger" onClick={() => act(() => api(`/admin/content/${c._id}`, { method: 'DELETE' }))}>Delete card</button>
        </div>)}</div>
      </>}
    </div>
  );
}
