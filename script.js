// main.js — portfolio interactions + layered background initialization

// ---------- Projects data ----------
const projects = [
  { id: 'proj-1', title: 'E-commerce SPA', desc: 'A fast e-commerce single-page app with cart & filters.', tags: ['frontend','fullstack'], img: svgData('ecom','E-commerce'), link: '#' },
  { id: 'proj-2', title: 'Design System', desc: 'Component-driven UI library focused on accessibility.', tags: ['uiux','frontend'], img: svgData('design','Design System'), link: '#' },
  { id: 'proj-3', title: 'Portfolio Site', desc: 'This portfolio — responsive, accessible and fast.', tags: ['frontend','uiux'], img: svgData('portfolio','Portfolio'), link: '#' },
  { id: 'proj-4', title: 'Realtime Chat', desc: 'Realtime UX demo (simulated in client).', tags: ['fullstack'], img: svgData('chat','Chat App'), link: '#' },
  { id: 'proj-5', title: 'Analytics Dashboard', desc: 'Interactive charts & filters, responsive UI.', tags: ['frontend'], img: svgData('dash','Dashboard'), link: '#' },
  { id: 'proj-6', title: 'Landing Page', desc: 'High-converting, A/B-friendly landing page.', tags: ['uiux','frontend'], img: svgData('landing','Landing'), link: '#' }
]

// ---------- DOM refs ----------
const grid = document.getElementById('projects-grid')
const filterBtns = Array.from(document.querySelectorAll('.filter-btn'))
const modalRoot = document.getElementById('project-modal')
const modalTitle = document.getElementById('modal-title')
const modalDesc = document.getElementById('modal-desc')
const modalLinks = document.getElementById('modal-links')
const modalClose = document.getElementById('modal-close')
const yearEl = document.getElementById('year')
const menuBtn = document.getElementById('menu-btn')
const mobileMenu = document.getElementById('mobile-menu')

// set year
if (yearEl) yearEl.textContent = new Date().getFullYear()

// ---------- Render projects ----------
function renderProjects(filter='all'){
  grid.innerHTML = ''
  const list = projects.filter(p => filter === 'all' ? true : p.tags.includes(filter))
  if (!list.length) {
    const empty = document.createElement('div'); empty.className = 'empty'; empty.textContent = 'No projects found'
    grid.appendChild(empty); return
  }
  list.forEach(p => {
    const card = document.createElement('article'); card.className = 'project-card'; card.tabIndex = 0
    card.innerHTML = `
      <div class="project-thumb"><img alt="${escapeHtml(p.title)}" src="${p.img}"></div>
      <div>
        <h4>${escapeHtml(p.title)}</h4>
        <p style="color:var(--muted);margin:8px 0">${escapeHtml(p.desc)}</p>
        <div style="display:flex;gap:8px;align-items:center">
          ${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}
          <button data-id="${p.id}" class="btn outline" style="margin-left:auto">Details</button>
        </div>
      </div>
    `
    card.addEventListener('keydown', e => { if (e.key === 'Enter') openProject(p.id) })
    card.querySelector('button')?.addEventListener('click', ()=> openProject(p.id))
    grid.appendChild(card)
  })
}

// open project modal
function openProject(id){
  const p = projects.find(x => x.id === id); if (!p) return
  modalTitle.textContent = p.title; modalDesc.textContent = p.desc
  modalLinks.innerHTML = `<a class="btn primary" href="${p.link}" target="_blank" rel="noopener noreferrer">Visit</a>`
  modalRoot.hidden = false; modalRoot.querySelector('.modal').focus()
}

// close modal
modalClose?.addEventListener('click', ()=> modalRoot.hidden = true)
modalRoot?.addEventListener('click', e => { if (e.target === modalRoot) modalRoot.hidden = true })
document.addEventListener('keydown', e => { if (e.key === 'Escape') modalRoot.hidden = true })

// filters
filterBtns.forEach(b => {
  b.addEventListener('click', ()=> {
    filterBtns.forEach(x => x.classList.remove('active')); b.classList.add('active')
    renderProjects(b.dataset.filter); grid.focus()
  })
})

// contact form (simulate)
const form = document.getElementById('contact-form')
const formStatus = document.getElementById('form-status')
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault()
    const fd = new FormData(form)
    const name = fd.get('name').trim(), email = fd.get('email').trim(), message = fd.get('message').trim()
    if (!name || !email || !message) { formStatus.textContent = 'Please complete all fields.'; return }
    formStatus.textContent = 'Sending…'
    setTimeout(()=>{ formStatus.textContent = 'Message sent — thank you!'; form.reset(); setTimeout(()=>formStatus.textContent='',3000)},900)
  })
}

// mobile menu toggle
menuBtn?.addEventListener('click', ()=> {
  const open = menuBtn.getAttribute('aria-expanded') === 'true'
  menuBtn.setAttribute('aria-expanded', String(!open))
  mobileMenu.hidden = open
})
document.querySelectorAll('.mobile-link').forEach(a => a.addEventListener('click', ()=> { mobileMenu.hidden = true; menuBtn.setAttribute('aria-expanded','false') }))

// initial render
renderProjects('all')

// escape helper
function escapeHtml(s=''){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) }

// small svg data helper for thumbnails
function svgData(key, label){
  const base = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'><rect width='100%' height='100%' fill='${key==='ecom'?'#fde68a':key==='design'?'#dbeafe':key==='portfolio'?'#d1fae5':'#fee2e2'}'/><text x='50%' y='50%' font-size='40' text-anchor='middle' dominant-baseline='middle' fill='#0b1220' font-family='Verdana'>${label}</text></svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(base)
}

/* ---------------------------------------------------
   Layered dynamic background (blob + particle layers)
   Integrated and auto-starts. Respects reduced-motion.
   --------------------------------------------------- */

(function initImprovedBackground(){
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const blobCanvas = document.getElementById('bg-blob');
  const partCanvas = document.getElementById('bg-particles');
  if (!blobCanvas || !partCanvas) return;

  const blobCtx = blobCanvas.getContext('2d', { alpha: true });
  const partCtx = partCanvas.getContext('2d', { alpha: true });

  let width = 0, height = 0, dpr = Math.max(1, window.devicePixelRatio || 1);
  let blobs = [], particles = [];
  let frameId = null, hidden = false;
  const BLOBS = 5;
  const PARTICLE_BASE = 45;
  const PARTICLE_MAX = 120;
  const MAX_LINK_DIST = 120;

  function makeBlob() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.max(width, height) * (0.12 + Math.random() * 0.14),
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      hue: 180 + Math.random() * 80,
      sat: 40 + Math.random() * 30,
      light: 45 + Math.random() * 15,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.0008 + Math.random() * 0.0018
    };
  }

  function makeParticle() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      r: 0.9 + Math.random() * 2.2,
      hue: 190 + Math.random() * 40,
      a: 0.6 + Math.random() * 0.35
    };
  }

  function resize() {
    const rect = document.body.getBoundingClientRect();
    width = Math.max(320, rect.width);
    height = Math.max(240, rect.height);
    dpr = Math.max(1, window.devicePixelRatio || 1);

    [blobCanvas, partCanvas].forEach(c => {
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
      c.style.width = width + 'px';
      c.style.height = height + 'px';
      const ctx = c === blobCanvas ? blobCtx : partCtx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });

    blobs = new Array(BLOBS).fill(0).map(() => makeBlob());
    const area = (width * height) / (1280 * 720);
    const pc = Math.min(PARTICLE_MAX, Math.max(16, Math.round(PARTICLE_BASE * area)));
    particles = new Array(pc).fill(0).map(() => makeParticle());
  }

  function drawBlobs(time) {
    blobCtx.clearRect(0, 0, width, height);
    const g = blobCtx.createLinearGradient(0, 0, width, height);
    g.addColorStop(0, 'rgba(2,10,20,0.06)');
    g.addColorStop(1, 'rgba(2,18,30,0.04)');
    blobCtx.fillStyle = g;
    blobCtx.fillRect(0, 0, width, height);

    blobCtx.globalCompositeOperation = 'lighter';
    for (let b of blobs) {
      b.phase += b.phaseSpeed * (1 + Math.sin(time * 0.0003));
      const wobble = Math.sin(b.phase) * (b.r * 0.06);
      const cx = (b.x + Math.cos(b.phase * 0.7) * wobble);
      const cy = (b.y + Math.sin(b.phase * 0.99) * wobble);

      const inner = Math.max(20, b.r * 0.08);
      const outer = b.r * 1.3;
      const grad = blobCtx.createRadialGradient(cx, cy, inner, cx, cy, outer);
      const color = `hsl(${b.hue}, ${b.sat}%, ${b.light}%)`;
      grad.addColorStop(0, color.replace(')', ', 0.85)'));
      grad.addColorStop(0.4, color.replace(')', ', 0.5)'));
      grad.addColorStop(1, color.replace(')', ', 0)'));

      blobCtx.fillStyle = grad;
      blobCtx.beginPath();
      blobCtx.arc(cx, cy, outer, 0, Math.PI * 2);
      blobCtx.fill();

      b.x += b.vx * (1 + Math.sin(time * 0.0002));
      b.y += b.vy * (1 + Math.cos(time * 0.00015));

      if (b.x < -b.r) b.x = width + b.r;
      if (b.x > width + b.r) b.x = -b.r;
      if (b.y < -b.r) b.y = height + b.r;
      if (b.y > height + b.r) b.y = -b.r;
    }
    blobCtx.globalCompositeOperation = 'source-over';
  }

  function drawParticles() {
    partCtx.clearRect(0, 0, width, height);
    partCtx.fillStyle = 'rgba(2,8,14,0.02)';
    partCtx.fillRect(0, 0, width, height);

    for (let p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;
    }

    const maxd = Math.min(MAX_LINK_DIST, Math.sqrt(width * height) * 0.06);
    partCtx.lineWidth = 0.8;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < maxd * maxd) {
          const alpha = 0.14 * (1 - (d2 / (maxd * maxd)));
          partCtx.strokeStyle = `rgba(140,200,220,${alpha})`;
          partCtx.beginPath();
          partCtx.moveTo(a.x, a.y);
          partCtx.lineTo(b.x, b.y);
          partCtx.stroke();
        }
      }
    }

    for (let p of particles) {
      const rad = Math.max(0.6, p.r);
      const g = partCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 6);
      g.addColorStop(0, `hsla(${p.hue},60%,60%,${p.a})`);
      g.addColorStop(1, `hsla(${p.hue},60%,60%,0)`);
      partCtx.fillStyle = g;
      partCtx.beginPath();
      partCtx.arc(p.x, p.y, rad * 2.2, 0, Math.PI * 2);
      partCtx.fill();
    }
  }

  function tick(time) {
    if (hidden) return;
    drawBlobs(time);
    drawParticles();
    frameId = requestAnimationFrame(tick);
  }

  let mouse = { x: null, y: null, active: false };
  function onMove(e) {
    const rect = partCanvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
    for (let p of particles) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 9000) {
        const force = (1 - (d2 / 9000)) * 0.6;
        p.vx += dx / Math.sqrt(d2 + 1) * 0.002 * force;
        p.vy += dy / Math.sqrt(d2 + 1) * 0.002 * force;
      }
    }
    for (let b of blobs) {
      const dx = b.x - mouse.x, dy = b.y - mouse.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < (b.r * b.r)) {
        b.vx += (dx / Math.sqrt(d2 + 1)) * 0.0006;
        b.vy += (dy / Math.sqrt(d2 + 1)) * 0.0006;
      }
    }
  }
  function onLeave(){ mouse.active = false; }

  function onVis() {
    if (document.hidden) { hidden = true; cancelAnimationFrame(frameId); } else { hidden = false; frameId = requestAnimationFrame(tick); }
  }

  function resize() {
    const rect = document.body.getBoundingClientRect();
    width = Math.max(320, rect.width);
    height = Math.max(240, rect.height);
    dpr = Math.max(1, window.devicePixelRatio || 1);

    [blobCanvas, partCanvas].forEach(c => {
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
      c.style.width = width + 'px';
      c.style.height = height + 'px';
      const ctx = c === blobCanvas ? blobCtx : partCtx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });

    blobs = new Array(BLOBS).fill(0).map(() => makeBlob());
    const area = (width * height) / (1280 * 720);
    const pc = Math.min(PARTICLE_MAX, Math.max(16, Math.round(PARTICLE_BASE * area)));
    particles = new Array(pc).fill(0).map(() => makeParticle());
  }

  resize();
  window.addEventListener('resize', ()=>{ clearTimeout(initImprovedBackground._t); initImprovedBackground._t = setTimeout(resize,120); });
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseleave', onLeave);
  document.addEventListener('visibilitychange', onVis);

  frameId = requestAnimationFrame(tick);

  setInterval(()=> {
    for (let p of particles) { p.vx *= 0.985; p.vy *= 0.985; p.vx += (Math.random()-0.5)*0.02; p.vy += (Math.random()-0.5)*0.02; }
    for (let b of blobs) { b.vx *= 0.998; b.vy *= 0.998; b.vx += (Math.random()-0.5)*0.002; b.vy += (Math.random()-0.5)*0.002; }
  }, 700);

  initImprovedBackground.destroy = ()=> {
    cancelAnimationFrame(frameId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('mousemove', onMove);
    document.removeEventListener('visibilitychange', onVis);
    blobCanvas.width = blobCanvas.height = partCanvas.width = partCanvas.height = 0;
  };
})();

// end of main.js
