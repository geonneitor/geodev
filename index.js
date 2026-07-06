/* geo::dev — Full Engine v2
   Fixes: initSpring, demo toggles, HUD, portfolio carousel */

/* ── THEMES ───────────────────────────────── */
const themes = {
  rose:   { p:'244 63 94',  hex:'#f43f5e' },
  purple: { p:'168 85 247', hex:'#a855f7' },
  blue:   { p:'59 130 246', hex:'#3b82f6' },
  cyan:   { p:'6 182 212',  hex:'#06b6d4' }
};

function setTheme(name, dot) {
  const t = themes[name];
  document.documentElement.style.setProperty('--p', t.p);
  document.documentElement.style.setProperty('--p-hex', t.hex);
  document.querySelectorAll('.tdot').forEach(d => d.classList.remove('on'));
  dot.classList.add('on');
  document.body.style.transition = 'background .05s';
  document.body.style.background = t.hex + '22';
  setTimeout(() => { document.body.style.background = ''; }, 120);
}

/* ── DOM READY ────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initParticles();
  initHoloGrid();
  initMatrix();
  initPCB();
  initSpring();
  initTilt();
  initReveal();
  initStats();
  initCalc();
  initClock();
  initProgress();
  initFaq();
  initComparator();
  initMagnetic();
  initGlobalMelt();
  initPredictiveRender();
  initPortfolioCarousel();
  initSound();

  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});

/* ── DEBUG HUD ────────────────────────────── */
const HUD = {
  show(title, details, code, cost) {
    let hud = document.getElementById('debug-hud');
    if (!hud) return;
    document.getElementById('hud-title').textContent  = title;
    document.getElementById('hud-details').textContent = details;
    document.getElementById('hud-code').textContent   = code;
    document.getElementById('hud-cost').textContent   = cost;
    hud.classList.add('show');
  },
  hide() {
    const hud = document.getElementById('debug-hud');
    if (hud) hud.classList.remove('show');
  }
};

const isMobile = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.innerWidth <= 768);

/* ── CURSOR ───────────────────────────────── */
function initCursor() {
  if (isMobile) {
    document.body.style.cursor = 'auto';
    return;
  }
  const dot  = document.getElementById('cur-dot');
  const ring = document.getElementById('cur-ring');
  const glow = document.getElementById('cur-glow');
  if (!dot || !ring || !glow) return;
  let mx=0, my=0, rx=0, ry=0, gx=0, gy=0;

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx+'px'; dot.style.top = my+'px';
  });

  (function tick() {
    rx += (mx-rx)*.12; ry += (my-ry)*.12;
    ring.style.left = rx+'px'; ring.style.top = ry+'px';
    gx += (mx-gx)*.04; gy += (my-gy)*.04;
    glow.style.left = gx+'px'; glow.style.top = gy+'px';
    requestAnimationFrame(tick);
  })();

  document.querySelectorAll('a, button, .tilt-card, .tdot').forEach(el => {
    el.addEventListener('mouseenter', () => {
      ring.style.width = ring.style.height = '56px';
      ring.style.opacity = '.5';
      dot.style.transform = 'translate(-50%,-50%) scale(3)';
    });
    el.addEventListener('mouseleave', () => {
      ring.style.width = ring.style.height = '40px';
      ring.style.opacity = '1';
      dot.style.transform = 'translate(-50%,-50%) scale(1)';
    });
  });
}

/* ── GLOBAL PARTICLES ─────────────────────── */
function initParticles() {
  const canvas = document.getElementById('global-particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, pts = [];
  const mouse = { x:null, y:null, r:150 };

  function resize() { w = canvas.width = innerWidth; h = canvas.height = innerHeight; }
  window.addEventListener('resize', resize);
  resize();
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  class Pt {
    constructor() { this.x = Math.random()*w; this.y = Math.random()*h; this._init(); }
    _init() {
      this.vx = (Math.random()-.5)*.4; this.vy = (Math.random()-.5)*.4;
      this.bx = this.x; this.by = this.y;
      this.size = Math.random()*1.5+.5; this.density = Math.random()*20+5;
    }
    update() {
      if (mouse.x !== null) {
        const dx = mouse.x-this.x, dy = mouse.y-this.y;
        const d = Math.sqrt(dx*dx+dy*dy);
        if (d < mouse.r) {
          const f = (mouse.r-d)/mouse.r;
          this.x -= (dx/d)*f*this.density*.8;
          this.y -= (dy/d)*f*this.density*.8;
        }
      }
      this.x += this.vx; this.y += this.vy;
      this.x += (this.bx-this.x)*.008; this.y += (this.by-this.y)*.008;
    }
    draw() {
      const hex = getComputedStyle(document.documentElement).getPropertyValue('--p-hex').trim();
      ctx.fillStyle = hex;
      ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI*2); ctx.fill();
    }
  }

  const count = isMobile ? 40 : 150;
  for (let i=0; i<count; i++) pts.push(new Pt());

  (function frame() {
    ctx.clearRect(0, 0, w, h);
    const hex = getComputedStyle(document.documentElement).getPropertyValue('--p-hex').trim();
    for (let a=0; a<pts.length; a++) {
      pts[a].update(); pts[a].draw();
      for (let b=a+1; b<pts.length; b++) {
        const dx = pts[a].x-pts[b].x, dy = pts[a].y-pts[b].y;
        const d = Math.sqrt(dx*dx+dy*dy);
        if (d < 90) {
          ctx.strokeStyle = hex; ctx.globalAlpha = (1-d/90)*.25;
          ctx.lineWidth = .5; ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke(); ctx.globalAlpha = 1;
        }
      }
    }
    requestAnimationFrame(frame);
  })();
}

/* ── HOLO GRID PARALLAX ────────────────────── */
function initHoloGrid() {
  const grid = document.getElementById('holo-grid');
  if (!grid) return;
  window.addEventListener('mousemove', e => {
    const x = (e.clientX/innerWidth-.5)*25, y = (e.clientY/innerHeight-.5)*25;
    grid.style.transform = `translate(${x}px,${y}px)`;
  });
}

/* ── geo.compile() MATRIX ─────────────────── */
function initMatrix() {
  const canvas = document.getElementById('matrix-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const resize = () => {
    canvas.width  = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
  };
  window.addEventListener('resize', resize);
  resize();

  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$<>{}[]::=>const let async';
  const sz = 10;
  let drops = [];
  function mkDrops() { drops = Array(Math.floor(canvas.width/sz)).fill(1); }
  mkDrops();

  setInterval(() => {
    ctx.fillStyle = 'rgba(0,3,8,.08)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const hex = getComputedStyle(document.documentElement).getPropertyValue('--p-hex').trim();
    ctx.fillStyle = hex; ctx.font = sz+'px monospace';
    drops.forEach((y, i) => {
      ctx.fillText(chars[Math.floor(Math.random()*chars.length)], i*sz, y*sz);
      if (y*sz > canvas.height && Math.random() > .98) drops[i] = 0;
      drops[i]++;
    });
  }, 40);
}

/* ── geo.deploy() PCB BACKGROUND ─────────────── */
function initPCB() {
  const canvas = document.getElementById('pcb-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const resize = () => {
    canvas.width  = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
  };
  window.addEventListener('resize', resize);
  resize();

  const pts = [];
  for (let i=0; i<50; i++) pts.push({
    x: Math.random()*canvas.width, y: Math.random()*canvas.height,
    vx: (Math.random()-.5), vy: (Math.random()-.5),
    life: Math.random()*80+20
  });

  (function frame() {
    ctx.fillStyle = 'rgba(0,3,8,.25)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const hex = getComputedStyle(document.documentElement).getPropertyValue('--p-hex').trim();
    pts.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy; p.life -= .15;
      if (p.x<0||p.x>canvas.width||p.y<0||p.y>canvas.height||p.life<=0) {
        Object.assign(p, {
          x:Math.random()*canvas.width, y:Math.random()*canvas.height,
          vx:(Math.random()-.5), vy:(Math.random()-.5), life:Math.random()*80+20
        });
      }
      ctx.fillStyle = hex; ctx.globalAlpha = p.life/100;
      ctx.beginPath(); ctx.arc(p.x, p.y, .8, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
      for (let j=i+1; j<pts.length; j++) {
        const d = Math.hypot(p.x-pts[j].x, p.y-pts[j].y);
        if (d < 55) {
          ctx.strokeStyle = hex; ctx.globalAlpha = .06;
          ctx.lineWidth = .5; ctx.beginPath();
          ctx.moveTo(p.x, p.y); ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke(); ctx.globalAlpha = 1;
        }
      }
    });
    requestAnimationFrame(frame);
  })();
}

/* ── geo.render() SPRING PHYSICS ─────────────── */
function initSpring() {
  const elements = document.querySelectorAll('.spring-text');
  if (!elements.length) return;

  window._springLetters = [];

  elements.forEach(el => {
    // Determine the wrap (closest demo-canvas-wrap or hero)
    const wrap = el.closest('.spring-wrap') || el.closest('#hero') || el.parentElement;
    if (!wrap) return;

    // Break into individual letter spans
    const text = el.textContent;
    el.innerHTML = '';
    const letters = [];
    text.split('').forEach(ch => {
      const span = document.createElement('span');
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.style.cssText = 'display:inline-block;position:relative;will-change:transform;';
      el.appendChild(span);
      letters.push({ el: span, x:0, y:0, vx:0, vy:0, wrap: wrap });
    });

    window._springLetters.push(...letters);

    let mouseX = -9999, mouseY = -9999;
    wrap.addEventListener('mousemove', e => {
      const r = wrap.getBoundingClientRect();
      mouseX = e.clientX - r.left; mouseY = e.clientY - r.top;
    });
    wrap.addEventListener('mouseleave', () => { mouseX = -9999; mouseY = -9999; });

    function physicsLoop() {
      letters.forEach(n => {
        const r = n.el.getBoundingClientRect();
        const wr = wrap.getBoundingClientRect();
        const cx = r.left - wr.left + r.width/2;
        const cy = r.top  - wr.top  + r.height/2;
        const dx = cx - mouseX, dy = cy - mouseY;
        const d  = Math.hypot(dx, dy);

        // Repulsion
        if (d < 100 && d > 0) {
          const f = ((100-d)/100) * 3;
          n.vx += (dx/d)*f; n.vy += (dy/d)*f;
        }
        // Spring back to origin
        n.vx += (0 - n.x) * 0.1;
        n.vy += (0 - n.y) * 0.1;
        // Dampen
        n.vx *= 0.82; n.vy *= 0.82;
        n.x  += n.vx; n.y  += n.vy;
        n.el.style.transform = `translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px)`;
      });
      requestAnimationFrame(physicsLoop);
    }
    physicsLoop();
  });

  window._springExplode = function() {
    window._springLetters.forEach((n, i) => {
      const angle = Math.random()*Math.PI*2;
      const force = 20 + Math.random()*30;
      n.vx = Math.cos(angle)*force; n.vy = Math.sin(angle)*force - 10;
    });
  };
}

/* ── 3D TILT ──────────────────────────────── */
function initTilt() {
  if (isMobile) return;
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = e.clientX-r.left, y = e.clientY-r.top;
      const rx = (y-r.height/2)/-10, ry = (x-r.width/2)/10;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
      card.style.setProperty('--tx', (x/r.width*100)+'%');
      card.style.setProperty('--ty', (y/r.height*100)+'%');
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

/* ── SCROLL REVEAL ────────────────────────── */
function initReveal() {
  document.querySelectorAll('.cap-grid, .price-grid').forEach(grid => {
    Array.from(grid.children).forEach((child, i) => {
      child.style.transitionDelay = (i * 0.07)+'s';
      child.classList.add('rev');
    });
  });
  const io = new IntersectionObserver(
    es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }),
    { threshold: .06 }
  );
  document.querySelectorAll('.rev').forEach(el => io.observe(el));
}

/* ── STATS COUNTER ────────────────────────── */
function initStats() {
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const target = +e.target.dataset.target;
      let val = 0;
      const inc = target/60;
      const t = setInterval(() => {
        val = Math.min(val+inc, target);
        e.target.textContent = Math.floor(val) + (target===99?'%':'');
        if (val >= target) clearInterval(t);
      }, 1200/60);
      io.unobserve(e.target);
    });
  }, { threshold: .3 });
  document.querySelectorAll('[data-target]').forEach(el => io.observe(el));
}

/* ── CALCULATOR ───────────────────────────── */
const calcData = [
  { label:'Web presencial premium',  agency:20000, geo:4990  },
  { label:'Web corporativa + PWA',   agency:30000, geo:6500  },
  { label:'Punto de Venta / Inventario', agency:45000, geo:8990 },
  { label:'Web App escalable',       agency:60000, geo:12500 },
  { label:'App local a la medida',   agency:90000, geo:18500 },
];

function initCalc() {
  const range   = document.getElementById('calc-range');
  const agEl    = document.getElementById('calc-agency');
  const geoEl   = document.getElementById('calc-geo');
  const saveEl  = document.getElementById('calc-save');
  const typeEl  = document.getElementById('calc-type');
  if (!range) return;
  const fmt = n => '$'+n.toLocaleString('es-MX');
  function update() {
    const d = calcData[range.value-1];
    agEl.textContent   = fmt(d.agency);
    geoEl.textContent  = fmt(d.geo);
    saveEl.textContent = fmt(d.agency-d.geo);
    typeEl.textContent = d.label;
  }
  range.addEventListener('input', update);
  update();
}

/* ── LIVE CLOCK ───────────────────────────── */
function initClock() {
  const el = document.getElementById('live-clock');
  if (!el) return;
  setInterval(() => {
    const n = new Date();
    el.textContent = [n.getHours(), n.getMinutes(), n.getSeconds()]
      .map(v => String(v).padStart(2,'0')).join(':');
  }, 1000);
}

/* ── PROGRESS BAR ─────────────────────────── */
function initProgress() {
  const bar  = document.getElementById('prog-bar');
  const mini = document.getElementById('mini-prog');
  window.addEventListener('scroll', () => {
    const pct = (scrollY/(document.body.scrollHeight-innerHeight)*100).toFixed(1);
    if (bar)  bar.style.width  = pct+'%';
    if (mini) mini.style.width = pct+'%';
  });
}

/* ── FAQ ──────────────────────────────────── */
function initFaq() { /* toggles via inline onclick */ }

function toggleFaq(btn) {
  const item   = btn.parentElement;
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
  if (!isOpen) item.classList.add('open');
}

/* ── COMPARATOR ───────────────────────────── */
function initComparator() {
  const wrap   = document.getElementById('comp-el');
  const before = document.getElementById('comp-before');
  const handle = document.getElementById('comp-handle');
  if (!wrap||!before||!handle) return;
  let dragging = false;
  function setPos(x) {
    const rect = wrap.getBoundingClientRect();
    const pct  = Math.min(Math.max((x-rect.left)/rect.width*100, 0), 100);
    before.style.clipPath = `inset(0 ${100-pct}% 0 0)`;
    handle.style.left = pct+'%';
  }
  wrap.addEventListener('mousedown', e  => { dragging=true; setPos(e.clientX); });
  window.addEventListener('mouseup',  () => dragging=false);
  window.addEventListener('mousemove', e => { if(dragging) setPos(e.clientX); });
  wrap.addEventListener('touchstart',  e => { dragging=true; setPos(e.touches[0].clientX); }, { passive:true });
  window.addEventListener('touchend',  () => dragging=false);
  window.addEventListener('touchmove', e => { if(dragging) setPos(e.touches[0].clientX); }, { passive:true });
}

/* ── MAGNETIC BUTTONS ─────────────────────── */
function initMagnetic() {
  document.querySelectorAll('.mag').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX-r.left-r.width/2;
      const y = e.clientY-r.top-r.height/2;
      btn.style.transform = `translate(${x*.25}px,${y*.35}px) scale(1.04)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
}

/* ── GLOBAL MELT ──────────────────────────── */
function initGlobalMelt() {
  const targets = document.querySelectorAll('.hf, .sec-title, .hero-h1, .spring-text');
  window.addEventListener('mousemove', e => {
    const hex = getComputedStyle(document.documentElement).getPropertyValue('--p-hex').trim();
    targets.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight || r.bottom < 0) {
        el.style.transform = ''; el.style.filter = ''; el.style.textShadow = '';
        return;
      }
      const dx = e.clientX-(r.left+r.width/2), dy = e.clientY-(r.top+r.height/2);
      const d  = Math.hypot(dx, dy);
      if (d < 300) {
        const f = (300-d)/15;
        el.style.transform   = `translate(${dx/35}px,${dy/35}px) scale(${1+f/150})`;
        el.style.textShadow  = 'none';
        el.style.filter      = 'none';
        el.style.transition  = 'none';
      } else {
        el.style.transform  = '';
        el.style.textShadow = '';
        el.style.filter     = '';
        el.style.transition = 'transform .8s cubic-bezier(.2,1,.3,1)';
      }
    });
  });
}

/* ── PREDICTIVE RENDER (section virtualization) ── */
function initPredictiveRender() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      e.target.classList.toggle('out-of-view', !e.isIntersecting);
    });
  }, { threshold:0, rootMargin:'300px 0px 300px 0px' });
  document.querySelectorAll('section').forEach(sec => io.observe(sec));
}

/* ══════════════════════════════════════════════
   DEMO TOGGLES
══════════════════════════════════════════════ */
const demoState = { compile:false, render:false, deploy:false };

function setDemoActive(id, active) {
  const card   = document.getElementById('demo-'+id);
  const label  = card ? card.querySelector('.demo-status-label') : null;
  const dot    = card ? card.querySelector('.demo-dot') : null;
  if (card)  card.classList.toggle('demo-active', active);
  if (label) label.textContent = active ? 'Activo' : 'Inactivo';
  if (dot)   dot.classList.toggle('dot-on', active);
}

/* ── DEMO 1: geo.compile() ─────────────────── */
let compileRaf = null, compileInt = null;

function toggleCompile() {
  if (demoState.compile) { stopCompile(); return; }
  demoState.compile = true;
  setDemoActive('compile', true);
  GeoSound.glitch();

  HUD.show(
    'geo.compile() · Deep System Runtime',
    'Simulación de desbordamiento de memoria y reconstrucción de DOM. Cuando la ingeniería de bajo nivel se encuentra con la imaginación, los límites del navegador desaparecen.',
    "system.reconstruct(0x4F2A); // Render buffer override",
    'Detalle técnico nivel: Impecable'
  );

  document.body.classList.add('shake-extreme');
  setTimeout(() => document.body.classList.remove('shake-extreme'), 1200);

  // One-time DOM setup
  if (!document.getElementById('geo-svg-glitch')) {
    const svgDiv = document.createElement('div');
    svgDiv.innerHTML = `<svg id="geo-svg-glitch" style="position:absolute;width:0;height:0;pointer-events:none">
      <filter id="geo-glitch-f" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.02 0.04" numOctaves="1" result="noise" id="geo-turb"/>
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" in="SourceGraphic" result="rc"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" in="SourceGraphic" result="gc"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" in="SourceGraphic" result="bc"/>
        <feDisplacementMap in="rc" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" result="rd" id="geo-dr"/>
        <feDisplacementMap in="gc" in2="noise" scale="0" xChannelSelector="G" yChannelSelector="R" result="gd" id="geo-dg"/>
        <feDisplacementMap in="bc" in2="noise" scale="0" xChannelSelector="B" yChannelSelector="G" result="bd" id="geo-db"/>
        <feBlend mode="screen" in="rd" in2="gd" result="rg"/>
        <feBlend mode="screen" in="rg" in2="bd"/>
      </filter></svg>`;
    document.body.appendChild(svgDiv);

    const crtEl = document.createElement('div');
    crtEl.id = 'geo-crt';
    crtEl.style.cssText = 'position:fixed;inset:0;z-index:9993;pointer-events:none;opacity:0;transition:opacity .5s;background:repeating-linear-gradient(0deg,rgba(0,0,0,.03) 0px,rgba(0,0,0,.03) 1px,transparent 1px,transparent 2px);';
    document.body.appendChild(crtEl);

    const mc = document.createElement('canvas');
    mc.id = 'geo-matrix-big';
    mc.style.cssText = 'position:fixed;inset:0;z-index:9992;pointer-events:none;opacity:0;transition:opacity 1.5s;mix-blend-mode:screen;';
    document.body.appendChild(mc);

    const msgEl = document.createElement('div');
    msgEl.id = 'geo-compile-msg';
    msgEl.style.cssText = 'position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .8s ease 2.5s;padding:1rem;';
    msgEl.innerHTML = `<div style="background:rgba(0,3,8,.97);border:1px solid rgba(var(--p),.3);border-radius:1.5rem;padding:3rem;max-width:540px;width:100%;text-align:center;backdrop-filter:blur(20px);box-shadow:0 0 80px rgba(var(--p),.15);">
      <div style="font-family:monospace;font-size:.55rem;color:#3f3f46;letter-spacing:.2em;text-transform:uppercase;margin-bottom:1.25rem;">geo::dev · system override active</div>
      <h2 style="font-family:'Outfit',sans-serif;font-size:2.25rem;font-weight:900;color:var(--p-hex);margin-bottom:1rem;text-transform:uppercase;line-height:1.1;">No es un error,<br>es control absoluto.</h2>
      <p style="color:#a1a1aa;font-size:.88rem;line-height:1.7;margin-bottom:2rem;">Este es el nivel de detalle que tu proyecto merece. Desde micro-interacciones hasta infraestructuras que parecen imposibles. Si puedes imaginarlo, puedo compilarlo.</p>
      <button onclick="toggleCompile()" style="background:var(--p-hex);color:#fff;font-weight:900;font-size:.75rem;text-transform:uppercase;letter-spacing:.12em;padding:.875rem 2.5rem;border-radius:12px;border:none;cursor:none;font-family:'Space Grotesk',sans-serif;">Restaurar realidad</button>
    </div>`;
    document.body.appendChild(msgEl);
    document.body.appendChild(msgEl);

    const styleEl = document.createElement('style');
    styleEl.id = 'geo-compile-style';
    styleEl.textContent = `
      body.geo-compile { background:#000308 !important; }
      body.geo-compile .wrap { filter:url(#geo-glitch-f); }
    `;
    document.head.appendChild(styleEl);
  }

  // Flash
  const flash = document.createElement('div');
  flash.style.cssText = 'position:fixed;inset:0;background:rgba(244,63,94,.3);z-index:10001;pointer-events:none;transition:opacity .5s;';
  document.body.appendChild(flash);
  requestAnimationFrame(() => { flash.style.opacity='0'; setTimeout(()=>flash.remove(), 600); });

  document.body.classList.add('geo-compile');
  document.getElementById('geo-crt').style.opacity = '1';

  // RGB aberration loop
  const dr = document.getElementById('geo-dr'), dg = document.getElementById('geo-dg'), db = document.getElementById('geo-db');
  const turb = document.getElementById('geo-turb');
  let fr = 0;
  function glitchLoop() {
    if (!demoState.compile) {
      [dr,dg,db].forEach(n => n.setAttribute('scale','0'));
      return;
    }
    fr++;
    const chaos = Math.min(1, fr/80);
    if (Math.random() < .3) {
      const s = Math.random()*50*chaos;
      turb.setAttribute('baseFrequency', `${Math.random()*.04*chaos} ${Math.random()*.08*chaos}`);
      dr.setAttribute('scale', (s-25).toString());
      dg.setAttribute('scale', (Math.random()*20*chaos-10).toString());
      db.setAttribute('scale', (-s+25).toString());
    } else { [dr,dg,db].forEach(n => n.setAttribute('scale','0')); }
    compileRaf = requestAnimationFrame(glitchLoop);
  }
  glitchLoop();

  // Phase 2: matrix rain overlay
  setTimeout(() => {
    if (!demoState.compile) return;
    const c = document.getElementById('geo-matrix-big');
    c.style.opacity = '0.4';
    c.width = innerWidth; c.height = innerHeight;
    const cx = c.getContext('2d');
    const CODE = '0123456789ABCDEFconst async await return function class import export new => () {} [] true false null undefined void typeof instanceof if else for while try catch'.split(' ');
    const fs = 13, cols = Math.floor(c.width/fs);
    const drops = Array.from({length:cols}, () => ({ y:Math.random()*-50, sp:.4+Math.random()*1.3, br:Math.random() }));
    compileInt = setInterval(() => {
      cx.fillStyle = 'rgba(0,3,8,.12)'; cx.fillRect(0,0,c.width,c.height);
      cx.font = fs+'px monospace';
      drops.forEach((d,i) => {
        const w = CODE[Math.floor(Math.random()*CODE.length)];
        cx.fillStyle = d.br > .92 ? 'rgba(255,255,255,.9)' : `rgba(244,63,94,${.15+d.br*.5})`;
        cx.fillText(w, i*fs, d.y*fs);
        if (d.y*fs > c.height && Math.random() > .975) d.y = 0;
        d.y += d.sp;
      });
    }, 33);
  }, 600);

  // Phase 3: message
  setTimeout(() => {
    if (!demoState.compile) return;
    const m = document.getElementById('geo-compile-msg');
    m.style.opacity = '1'; m.style.pointerEvents = 'auto';
  }, 2800);
}

function stopCompile() {
  demoState.compile = false;
  cancelAnimationFrame(compileRaf);
  clearInterval(compileInt);
  document.body.classList.remove('geo-compile');
  ['geo-crt','geo-matrix-big','geo-compile-msg'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.opacity = '0';
    if (id==='geo-compile-msg') el.style.pointerEvents = 'none';
  });
  const dr = document.getElementById('geo-dr'), dg = document.getElementById('geo-dg'), db = document.getElementById('geo-db');
  if (dr) [dr,dg,db].forEach(n => n.setAttribute('scale','0'));
  setDemoActive('compile', false);
  HUD.hide();
}

// Legacy alias (used in onclick on the card)
function playCompile() { toggleCompile(); }

/* ── DEMO 2: geo.render() SPRING ──────────── */
let renderActive = false;

function toggleRender() {
  if (renderActive) { stopRender(); return; }
  renderActive = true;
  demoState.render = true;
  setDemoActive('render', true);
  GeoSound.click();

  HUD.show(
    'geo.render() · Fragmented Physics',
    'Cálculo de colisiones y fragmentación en tiempo real. Cada nodo reacciona de manera independiente a la gravedad y repulsión del cursor.',
    'particles.fragment().rebound();',
    'Fluidez técnica: 60 FPS estables'
  );

  const textEl = document.querySelector('.spring-text');
  if (textEl) {
    textEl.style.filter = 'url(#geo-gooey)';
    textEl.classList.add('fragmented');
  }

  // Trigger explosion
  if (window._springExplode) window._springExplode();
  if (window._springActive !== undefined) window._springActive = true;
}

function stopRender() {
  renderActive = false;
  demoState.render = false;
  const textEl = document.querySelector('.spring-text');
  if (textEl) {
    textEl.style.filter = '';
    textEl.classList.remove('fragmented');
  }
  setDemoActive('render', false);
  HUD.hide();
}

/* ── DEMO 3: geo.deploy() FULL PCB ─────────── */
let deployCanvas = null, deployAnimId = null, deploySignalInt = null;
let pcbNodes = [], pcbSignals = [];

function toggleDeploy() {
  if (demoState.deploy) { stopDeploy(); return; }
  demoState.deploy = true;
  setDemoActive('deploy', true);
  GeoSound.hum(5, 80);

  HUD.show(
    'geo.deploy() · Neural Grid Infrastructure',
    'Visualización de infraestructura distribuida. Rutas de datos optimizadas que se adaptan dinámicamente a la carga del sistema.',
    'infra.optimizePath().deploy();',
    'Escalabilidad: Infinita'
  );

  document.body.style.filter  = 'sepia(1) hue-rotate(80deg) saturate(2.5) brightness(.85)';
  document.body.style.transition = 'filter .8s';

  deployCanvas = document.createElement('canvas');
  deployCanvas.id = 'geo-pcb-full';
  deployCanvas.style.cssText = 'position:fixed;inset:0;z-index:9991;pointer-events:none;mix-blend-mode:screen;';
  document.body.appendChild(deployCanvas);
  const pc = deployCanvas.getContext('2d');

  function resizePCB() {
    deployCanvas.width  = innerWidth;
    deployCanvas.height = innerHeight;
    buildPCBGrid();
  }
  function buildPCBGrid() {
    pcbNodes = []; pcbSignals = [];
    const sp = 55, cols = Math.ceil(deployCanvas.width/sp), rows = Math.ceil(deployCanvas.height/sp);
    for (let i=0; i<cols; i++) for (let j=0; j<rows; j++) {
      if (Math.random() > .65) pcbNodes.push({
        x: i*sp+(Math.random()*16-8), y: j*sp+(Math.random()*16-8),
        conns: [], active: 0
      });
    }
    pcbNodes.forEach((n,i) => pcbNodes.forEach((n2,j) => {
      if (i>=j) return;
      const dx = Math.abs(n.x-n2.x), dy = Math.abs(n.y-n2.y);
      if ((dx<sp*1.6&&dy<14)||(dy<sp*1.6&&dx<14)) {
        if (Math.random()>.35&&n.conns.length<4&&n2.conns.length<4) {
          n.conns.push(n2); n2.conns.push(n);
        }
      }
    }));
  }
  window.addEventListener('resize', resizePCB);
  resizePCB();

  deploySignalInt = setInterval(() => {
    if (!demoState.deploy || !pcbNodes.length) return;
    const s = pcbNodes[Math.floor(Math.random()*pcbNodes.length)];
    if (s.conns.length > 0) {
      const e = s.conns[Math.floor(Math.random()*s.conns.length)];
      pcbSignals.push({ sx:s.x, sy:s.y, ex:e.x, ey:e.y, p:0, sp:.015+Math.random()*.03, endNode:e });
    }
    if (pcbSignals.length > 80) pcbSignals.splice(0, 20);
  }, 80);

  function drawPCB() {
    if (!demoState.deploy) return;
    pc.clearRect(0, 0, deployCanvas.width, deployCanvas.height);
    // Trace lines
    pc.lineWidth = 1; pc.strokeStyle = 'rgba(34,197,94,.12)';
    pcbNodes.forEach(n => {
      n.conns.forEach(n2 => {
        pc.beginPath(); pc.moveTo(n.x, n.y);
        if (Math.abs(n.x-n2.x) > Math.abs(n.y-n2.y)) {
          pc.lineTo((n.x+n2.x)/2, n.y); pc.lineTo((n.x+n2.x)/2, n2.y);
        } else {
          pc.lineTo(n.x, (n.y+n2.y)/2); pc.lineTo(n2.x, (n.y+n2.y)/2);
        }
        pc.lineTo(n2.x, n2.y); pc.stroke();
      });
    });
    // Nodes
    pcbNodes.forEach(n => {
      pc.beginPath(); pc.arc(n.x, n.y, n.active>0 ? 3.5 : 2, 0, Math.PI*2);
      pc.fillStyle = n.active>0 ? `rgba(34,197,94,${Math.min(1,n.active)})` : 'rgba(34,197,94,.2)';
      if (n.active>0) { pc.shadowBlur=10; pc.shadowColor='rgba(34,197,94,.8)'; }
      pc.fill(); pc.shadowBlur=0;
      if (n.active>0) n.active -= .04;
    });
    // Signal pulses
    pcbSignals.forEach(sig => {
      sig.p += sig.sp;
      const t = Math.min(1, sig.p);
      let cx, cy;
      if (Math.abs(sig.sx-sig.ex) > Math.abs(sig.sy-sig.ey)) {
        const mid = (sig.sx+sig.ex)/2;
        if (t<.5) { cx=sig.sx+(mid-sig.sx)*t*2; cy=sig.sy; }
        else { cx=mid; cy=sig.sy+(sig.ey-sig.sy)*(t-.5)*2; }
      } else {
        const mid = (sig.sy+sig.ey)/2;
        if (t<.5) { cx=sig.sx; cy=sig.sy+(mid-sig.sy)*t*2; }
        else { cx=sig.sx+(sig.ex-sig.sx)*(t-.5)*2; cy=mid; }
      }
      const grad = pc.createRadialGradient(cx,cy,0,cx,cy,7);
      grad.addColorStop(0,'rgba(255,255,255,.95)');
      grad.addColorStop(.4,'rgba(34,197,94,.8)');
      grad.addColorStop(1,'transparent');
      pc.beginPath(); pc.arc(cx,cy,5,0,Math.PI*2);
      pc.fillStyle = grad; pc.fill();
      if (sig.p >= 1) sig.endNode.active = 1.2;
    });
    pcbSignals = pcbSignals.filter(s => s.p < 1);
    deployAnimId = requestAnimationFrame(drawPCB);
  }
  drawPCB();

  // Exit prompt
  const exitMsg = document.createElement('div');
  exitMsg.id = 'geo-deploy-exit';
  exitMsg.style.cssText = 'position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);z-index:9999;background:rgba(0,3,8,.9);border:1px solid rgba(34,197,94,.3);border-radius:12px;padding:.75rem 1.75rem;font-size:.7rem;font-weight:700;color:rgba(34,197,94,.8);letter-spacing:.15em;text-transform:uppercase;backdrop-filter:blur(12px);cursor:none;animation:blink 1.5s infinite;';
  exitMsg.textContent = ':: Click para salir del modo deploy ::';
  exitMsg.onclick = stopDeploy;
  document.body.appendChild(exitMsg);
}

function stopDeploy() {
  demoState.deploy = false;
  cancelAnimationFrame(deployAnimId);
  clearInterval(deploySignalInt);
  document.body.style.filter = '';
  document.body.style.transition = 'filter .6s';
  setTimeout(() => document.body.style.transition='', 700);
  if (deployCanvas) { deployCanvas.remove(); deployCanvas = null; }
  const ex = document.getElementById('geo-deploy-exit');
  if (ex) ex.remove();
  setDemoActive('deploy', false);
  HUD.hide();
}

/* ══════════════════════════════════════════════
   SOUND ENGINE
══════════════════════════════════════════════ */
const GeoSound = {
  ctx: null, gainNode: null, muted: false,

  _init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = .25;
    this.gainNode.connect(this.ctx.destination);
  },

  _noise(dur=.4, freq=2000, vol=1) {
    if (this.muted || !this.ctx) return;
    const n   = this.ctx.sampleRate * dur;
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d   = buf.getChannelData(0);
    for (let i=0; i<n; i++) d[i] = (Math.random()*2-1)*.25;
    const src  = this.ctx.createBufferSource(); src.buffer = buf;
    const filt = this.ctx.createBiquadFilter(); filt.type='bandpass'; filt.frequency.value=freq; filt.Q.value=.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, this.ctx.currentTime+dur);
    src.connect(filt); filt.connect(g); g.connect(this.gainNode);
    src.start(); src.stop(this.ctx.currentTime+dur);
  },

  hum(dur=3, freq=55) {
    if (this.muted) return;
    this._init();
    const osc = this.ctx.createOscillator(); osc.frequency.value=freq; osc.type='sine';
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(.06, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, this.ctx.currentTime+dur);
    osc.connect(g); g.connect(this.gainNode);
    osc.start(); osc.stop(this.ctx.currentTime+dur);
  },

  glitch() {
    this._init();
    if (this.muted) return;
    [0,80,160,240,380].forEach(d =>
      setTimeout(() => this._noise(.12, 800+Math.random()*4000), d)
    );
    this.hum(3, 52);
    setTimeout(() => this._noise(.3, 200, .6), 500);
  },

  click() {
    this._init();
    if (this.muted) return;
    this._noise(.06, 1200, .35);
  }
};

function initSound() {
  const btn = document.getElementById('mute-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    GeoSound._init();
    GeoSound.muted = !GeoSound.muted;
    if (GeoSound.gainNode) GeoSound.gainNode.gain.value = GeoSound.muted ? 0 : .25;
    btn.querySelector('i').className = GeoSound.muted ? 'fas fa-volume-mute' : 'fas fa-volume-up';
  });
}

/* ══════════════════════════════════════════════
   PORTFOLIO CAROUSEL
══════════════════════════════════════════════ */
function initPortfolioCarousel() {
  const track  = document.getElementById('port-track');
  const dotsEl = document.getElementById('port-dots');
  const thumbs = document.querySelectorAll('#port-thumbs .p-thumb');
  if (!track) return;

  const slides = track.querySelectorAll('.port-slide');
  const total  = slides.length;
  let cur = 0, timer;

  // Build dots
  for (let i=0; i<total; i++) {
    const d = document.createElement('div');
    d.className = 'p-dot' + (i===0 ? ' on' : '');
    d.onclick = () => goTo(i);
    dotsEl.appendChild(d);
  }

  function render() {
    track.style.transform = `translateX(-${cur*100}%)`;
    dotsEl.querySelectorAll('.p-dot').forEach((d,i) => d.classList.toggle('on', i===cur));
    thumbs.forEach((t,i) => t.classList.toggle('on', i===cur));
  }

  function goTo(i) { cur = i; render(); reset(); }
  window.portMove = dir => { cur = (cur+dir+total)%total; render(); reset(); };
  window.portGoTo = goTo;

  function reset() {
    clearInterval(timer);
    timer = setInterval(() => portMove(1), 5500);
  }

  // Touch swipe
  const outer = document.getElementById('port-outer');
  let sx = 0;
  outer.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive:true });
  outer.addEventListener('touchend',   e => {
    if (Math.abs(e.changedTouches[0].clientX-sx) > 50)
      portMove(e.changedTouches[0].clientX < sx ? 1 : -1);
  });
  outer.addEventListener('mouseenter', () => clearInterval(timer));
  outer.addEventListener('mouseleave', () => reset());

  reset(); render();
}

/* ── HELPER ACTIONS ───────────────────────── */
function geoConfetti() {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;z-index:10002;pointer-events:none;';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  canvas.width = innerWidth; canvas.height = innerHeight;

  const particles = [];
  const colors = ['#f43f5e', '#a855f7', '#3b82f6', '#06b6d4', '#fff'];

  for (let i=0; i<100; i++) {
    particles.push({
      x: innerWidth/2, y: innerHeight/2,
      vx: (Math.random()-0.5)*20, vy: (Math.random()-0.5)*20 - 10,
      size: Math.random()*8+4, color: colors[Math.floor(Math.random()*colors.length)],
      r: Math.random()*Math.PI*2, vr: (Math.random()-0.5)*0.2,
      life: 1
    });
  }

  function frame() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.5; // Gravity
      p.r += p.vr; p.life -= 0.015;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.color; ctx.globalAlpha = p.life;
      ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
      ctx.restore();
    });
    if (particles[0].life > 0) requestAnimationFrame(frame);
    else canvas.remove();
  }
  frame();
}

function geoThanos(el) {
  if (el._thanos) return; el._thanos = true;
  el.style.transition = 'all 2s cubic-bezier(0.4, 0, 1, 1)';
  el.style.filter = 'blur(10px) contrast(200%)';
  el.style.opacity = '0';
  el.style.transform = 'scale(1.1) translateY(-20px) rotate(2deg)';

  // Create "dust"
  for(let i=0; i<30; i++) {
    const dust = document.createElement('div');
    const r = el.getBoundingClientRect();
    dust.style.cssText = `position:fixed; top:${r.top+Math.random()*r.height}px; left:${r.left+Math.random()*r.width}px; width:4px; height:4px; background:var(--p-hex); z-index:9999; border-radius:50%; pointer-events:none; transition: all ${1+Math.random()}s ease-out;`;
    document.body.appendChild(dust);
    requestAnimationFrame(() => {
      dust.style.transform = `translate(${(Math.random()-0.5)*200}px, -${100+Math.random()*200}px) scale(0)`;
      dust.style.opacity = '0';
    });
    setTimeout(() => dust.remove(), 2000);
  }

  setTimeout(() => {
    el.style.transition = 'all 1s';
    el.style.filter = ''; el.style.opacity = '1'; el.style.transform = '';
    el._thanos = false;
  }, 4000);
}

function geoGlitch() {
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:10000;pointer-events:none;background:rgba(var(--p),0.15);mix-blend-mode:difference;';
  document.body.appendChild(overlay);

  document.body.style.filter = 'invert(1) hue-rotate(180deg) skew(5deg)';
  setTimeout(() => {
    document.body.style.filter = '';
    overlay.remove();
  }, 150);

  if (GeoSound.glitch) GeoSound.glitch();
}

function flashClock() {
  const el = document.getElementById('live-clock');
  if (!el) return;
  el.style.transition = 'none';
  el.style.color = '#fff';
  el.style.textShadow = '0 0 20px var(--p-hex)';
  setTimeout(() => {
    el.style.transition = 'all 1s';
    el.style.color = '';
    el.style.textShadow = '';
  }, 100);
}

function pulseScroll() {
  const bar = document.getElementById('prog-bar');
  if (!bar) return;
  bar.style.height = '6px';
  bar.style.boxShadow = '0 0 30px var(--p-hex)';
  setTimeout(() => {
    bar.style.height = '';
    bar.style.boxShadow = '';
  }, 800);
}

function geoGravitySurge() {
  // Access global particles if possible, or just create a flash
  const canvas = document.getElementById('global-particles');
  if (!canvas) return;
  document.body.style.transform = 'scale(0.98)';
  document.body.style.transition = 'transform 0.1s';
  setTimeout(() => { document.body.style.transform = ''; }, 100);
  
  // Visual surge
  geoGlitch();
}

function geoMatrixExplosion(el) {
  const canvas = document.createElement('canvas');
  const r = el.getBoundingClientRect();
  canvas.width = r.width; canvas.height = r.height;
  canvas.style.cssText = `position:fixed; top:${r.top}px; left:${r.left}px; width:${r.width}px; height:${r.height}px; pointer-events:none; z-index:100; opacity:0.6;`;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  
  const chars = '01'.split('');
  const fontSize = 10;
  const columns = canvas.width / fontSize;
  const drops = Array(Math.floor(columns)).fill(0);

  let frames = 0;
  function draw() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--p-hex');
    ctx.font = fontSize + 'px monospace';

    for (let i = 0; i < drops.length; i++) {
      const text = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(text, i * fontSize, drops[i] * fontSize);
      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
    frames++;
    if (frames < 100) requestAnimationFrame(draw);
    else {
      canvas.style.transition = 'opacity 0.5s';
      canvas.style.opacity = '0';
      setTimeout(() => canvas.remove(), 500);
    }
  }
  draw();
}
