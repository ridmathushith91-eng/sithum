/* ================================================================
   LOVE LETTER WEBSITE — script.js
   All interactivity, animations, and logic.
   ================================================================ */

'use strict';

/* ================================================================
   ██████╗  CONFIG — CUSTOMIZE EVERYTHING HERE
   ================================================================
   Change all values below to personalize this for your loved one.
   ================================================================ */
const CONFIG = {

  /* ── SECURITY ── */
  // CUSTOMIZE: Change this to your secret password
  password: 'iloveyou',

  /* ── NAMES ── */
  // CUSTOMIZE: The person receiving this letter
  recipientName: 'My Love',
  // CUSTOMIZE: Your name (appears as the letter signature)
  senderName: 'Your Name',

  /* ── LETTER CONTENT ──────────────────────────────────────────
     Each string below is one paragraph of your love letter.
     Add, remove, or edit as many as you like.
     Use \n for a line break within a paragraph.
  ─────────────────────────────────────────────────────────────── */
  letterParagraphs: [
  'Wasthu, oya thamayi mage jeevithe hamaba una watinama gift eka. Oya marama caring partner kenek. Oya mage jeevitheta godak watinawa. Mama oyata godak adarei, eth mata ewa wachana walin kiyanna amarui. Mama meka liyanne thaniyema, hadavathinma .',

  'Mama asai oya ekka innna, hurathal wenna, pissu natanna, hina wenna, thava podi podi dewal walin satutin jeewath wenna. E chuti chuti wada oya dannawane. Mama mehema girlfriend kenek ekka me wage sathutin idala na kawadawath.',

  'Mee dewal karanna mama issara idanma asa kara, eth ewa karanna mata kawuruth hitiye na. Dan mata oya innawa. Eka mata loku sanaseemak. Hithapu nathi welawakadi, hithapu nathi widihata mage jeewitheta apu oya, mage lokaya lassana kala.',

  'Oya mage hitha, mage sanaseema, mage sathuta. Oya langa innakota mata anith okkoma amathaka wenawa. Mama oyata godak adarei wasthu, eka kawadawath wenas wenne na.',

  'Thank you for loving me, staying with me, and making my life beautiful every single day. Mama hamadama oyawa adarei ❤️',
],
  /* ── CLOSING QUOTE ──────────────────────────────────────────
     The romantic quote displayed at the very bottom of the page.
  ─────────────────────────────────────────────────────────────── */
  closingQuote: 'In all the world, there is no heart for me like yours.',

  /* ── MUSIC ───────────────────────────────────────────────────
     REPLACE: Put your mp3 file in the music/ folder.
     Name it background.mp3 OR change the path below.
     Recommended: a soft instrumental piano / romantic piece.
  ─────────────────────────────────────────────────────────────── */
  musicFile: 'music/background.mp3',
  musicVolume: 0.4,   // 0.0 (silent) → 1.0 (full volume)

  /* ── TYPING ANIMATION ── */
  typingSpeed: 28,      // ms per character (lower = faster)
  typingDelay: 600,     // ms delay between paragraphs

  /* ── HEARTS ── */
  heartCount: 18,       // number of floating hearts on screen
  heartEmojis: ['❤️','💕','🌹','💗','💖','✨','💌','🌸'],

  /* ── PARTICLES ── */
  particleCount: 55,
};

/* ================================================================
   DOM REFERENCES
   ================================================================ */
const $ = id => document.getElementById(id);

const dom = {
  loginSection:      $('loginSection'),
  envelopeSection:   $('envelopeSection'),
  letterSection:     $('letterSection'),
  passwordInput:     $('passwordInput'),
  unlockBtn:         $('unlockBtn'),
  lockIcon:          $('lockIcon'),
  errorMsg:          $('errorMsg'),
  envelope:          $('envelope'),
  envelopeFlap:      $('envelopeFlap'),
  openEnvelopeBtn:   $('openEnvelopeBtn'),
  letterBody:        $('letterBody'),
  letterDate:        $('letterDate'),
  letterAuthor:      $('letterAuthor'),
  recipientName:     $('recipientName'),
  closingQuote:      $('closingQuote'),
  heartsContainer:   $('heartsContainer'),
  particleCanvas:    $('particleCanvas'),
  mouseGlow:         $('mouseGlow'),
  musicBtn:          $('musicBtn'),
  transitionOverlay: $('transitionOverlay'),
};

/* ================================================================
   STATE
   ================================================================ */
const state = {
  currentSection: 'login',
  musicPlaying: false,
  audio: null,
  typingInProgress: false,
  paragraphIndex: 0,
  charIndex: 0,
  particles: [],
  animFrameId: null,
  intersectionObserver: null,
};

/* ================================================================
   INITIALIZATION
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  injectNames();
  injectDate();
  injectClosingQuote();
  buildLetterParagraphs();
  initParticles();
  initHearts();
  initMouseGlow();
  initMusicButton();
  bindLoginEvents();
  bindEnvelopeEvents();
  initScrollObserver();
});

/* ================================================================
   INJECT DYNAMIC CONTENT
   ================================================================ */
function injectNames() {
  if (dom.recipientName)  dom.recipientName.textContent  = CONFIG.recipientName;
  if (dom.letterAuthor)   dom.letterAuthor.textContent   = CONFIG.senderName;
}

function injectDate() {
  if (!dom.letterDate) return;
  const opts = { year: 'numeric', month: 'long', day: 'numeric' };
  dom.letterDate.textContent = new Date().toLocaleDateString('en-US', opts);
}

function injectClosingQuote() {
  if (dom.closingQuote) dom.closingQuote.textContent = CONFIG.closingQuote;
}

/* ================================================================
   BUILD LETTER PARAGRAPH ELEMENTS (hidden, filled by typing anim)
   ================================================================ */
function buildLetterParagraphs() {
  if (!dom.letterBody) return;
  dom.letterBody.innerHTML = '';
  CONFIG.letterParagraphs.forEach((_, i) => {
    const p = document.createElement('p');
    p.className = 'letter-paragraph';
    p.dataset.index = i;
    dom.letterBody.appendChild(p);
  });
}

/* ================================================================
   LOGIN — VALIDATION & UNLOCK
   ================================================================ */
function bindLoginEvents() {
  if (!dom.unlockBtn) return;

  dom.unlockBtn.addEventListener('click', attemptUnlock);

  dom.passwordInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') attemptUnlock();
    // Clear error on typing
    hideError();
  });
}

function attemptUnlock() {
  const val = dom.passwordInput.value.trim().toLowerCase();
  const pwd = CONFIG.password.toLowerCase();

  if (val === pwd) {
    onUnlockSuccess();
  } else {
    onUnlockFail();
  }
}

function onUnlockSuccess() {
  // Lock → unlocked animation
  dom.lockIcon.textContent = '🔓';
  dom.lockIcon.classList.add('unlocked');

  // Button feedback
  dom.unlockBtn.querySelector('.btn-text').textContent = 'Opening… 💌';
  dom.unlockBtn.disabled = true;

  hideError();

  // Burst hearts at click
  burstHearts(12);

  setTimeout(() => transitionTo('envelope'), 900);
}

function onUnlockFail() {
  dom.passwordInput.classList.add('shake');
  showError('Hmm… that\'s not quite right. Try again, love 🌹');
  dom.lockIcon.textContent = '🔒';

  dom.passwordInput.addEventListener('animationend', () => {
    dom.passwordInput.classList.remove('shake');
  }, { once: true });
}

function showError(msg) {
  dom.errorMsg.textContent = msg;
  dom.errorMsg.classList.add('visible');
}

function hideError() {
  dom.errorMsg.classList.remove('visible');
}

/* ================================================================
   SECTION TRANSITIONS
   ================================================================ */
function transitionTo(sectionName) {
  // Fade out overlay
  dom.transitionOverlay.classList.add('fade-in');

  setTimeout(() => {
    // Hide all sections
    Object.values({
      login:    dom.loginSection,
      envelope: dom.envelopeSection,
      letter:   dom.letterSection,
    }).forEach(s => s && s.classList.remove('active'));

    // Show target section
    const target = {
      login:    dom.loginSection,
      envelope: dom.envelopeSection,
      letter:   dom.letterSection,
    }[sectionName];

    if (target) {
      target.classList.add('active');
      state.currentSection = sectionName;
    }

    // Handle letter section specifics
    if (sectionName === 'letter') {
      // Make it scrollable (override fixed positioning)
      dom.letterSection.style.position = 'relative';
      dom.letterSection.style.height   = 'auto';
      dom.letterSection.style.minHeight = '100vh';
      window.scrollTo({ top: 0 });
      setTimeout(startTypingAnimation, 800);
    }

    // Fade overlay back out
    setTimeout(() => {
      dom.transitionOverlay.classList.remove('fade-in');
    }, 100);
  }, 500);
}

/* ================================================================
   ENVELOPE ANIMATION
   ================================================================ */
function bindEnvelopeEvents() {
  if (!dom.openEnvelopeBtn) return;

  // Clicking envelope also works
  dom.envelope && dom.envelope.addEventListener('click', triggerEnvelopeOpen);
  dom.openEnvelopeBtn.addEventListener('click', triggerEnvelopeOpen);
}

function triggerEnvelopeOpen() {
  if (dom.envelope.classList.contains('open')) return;

  dom.envelope.classList.add('open');
  dom.openEnvelopeBtn.style.opacity = '0';
  dom.openEnvelopeBtn.style.pointerEvents = 'none';

  // Burst hearts
  burstHearts(8);

  // After envelope opens, go to letter
  setTimeout(() => transitionTo('letter'), 1400);
}

/* ================================================================
   TYPING ANIMATION
   ================================================================ */
function startTypingAnimation() {
  state.paragraphIndex = 0;
  state.typingInProgress = true;
  typeNextParagraph();
}

function typeNextParagraph() {
  if (state.paragraphIndex >= CONFIG.letterParagraphs.length) {
    state.typingInProgress = false;
    revealClosingSection();
    return;
  }

  const paragraphs = dom.letterBody.querySelectorAll('.letter-paragraph');
  const p = paragraphs[state.paragraphIndex];
  const text = CONFIG.letterParagraphs[state.paragraphIndex];

  if (!p) return;

  // Reveal paragraph element
  p.classList.add('revealed');

  // Add cursor
  const cursor = document.createElement('span');
  cursor.className = 'typing-cursor';
  p.appendChild(cursor);

  let charIdx = 0;

  function typeChar() {
    if (charIdx < text.length) {
      // Insert character before cursor
      cursor.insertAdjacentText('beforebegin', text[charIdx]);
      charIdx++;
      setTimeout(typeChar, CONFIG.typingSpeed);
    } else {
      // Remove cursor, move to next paragraph
      cursor.remove();
      state.paragraphIndex++;
      setTimeout(typeNextParagraph, CONFIG.typingDelay);
    }
  }

  setTimeout(typeChar, 200);
}

/* ================================================================
   REVEAL CLOSING SECTION AFTER LETTER
   ================================================================ */
function revealClosingSection() {
  const closing = document.querySelector('.closing-section');
  if (!closing) return;

  setTimeout(() => {
    closing.classList.add('revealed');
    burstHearts(20);
  }, 600);
}

/* ================================================================
   SCROLL-BASED REVEAL (gallery items, etc.)
   ================================================================ */
function initScrollObserver() {
  if (!('IntersectionObserver' in window)) return;

  state.intersectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        // Stagger gallery items
        const delay = el.dataset.delay || 0;
        setTimeout(() => el.classList.add('revealed'), Number(delay));
        state.intersectionObserver.unobserve(el);
      }
    });
  }, { threshold: 0.15 });

  // Observe gallery items with staggered delays
  document.querySelectorAll('.gallery-item').forEach((item, i) => {
    item.dataset.delay = i * 180;
    state.intersectionObserver.observe(item);
  });

  document.querySelectorAll('.scroll-reveal').forEach(el => {
    state.intersectionObserver.observe(el);
  });
}

/* ================================================================
   FLOATING HEARTS
   ================================================================ */
function initHearts() {
  // Create initial floating hearts with staggered start
  for (let i = 0; i < CONFIG.heartCount; i++) {
    setTimeout(() => spawnHeart(), i * 1200 + Math.random() * 3000);
  }

  // Keep hearts cycling
  setInterval(() => {
    if (document.querySelectorAll('.floating-heart').length < CONFIG.heartCount) {
      spawnHeart();
    }
  }, 1800);
}

function spawnHeart() {
  const heart = document.createElement('span');
  heart.className = 'floating-heart';
  heart.textContent = CONFIG.heartEmojis[Math.floor(Math.random() * CONFIG.heartEmojis.length)];

  const size    = 0.7 + Math.random() * 1.4;
  const left    = 2  + Math.random() * 96;
  const dur     = 7  + Math.random() * 9;
  const delay   = Math.random() * 2;

  heart.style.cssText = `
    left: ${left}%;
    font-size: ${size}rem;
    animation-duration: ${dur}s;
    animation-delay: ${delay}s;
  `;

  dom.heartsContainer.appendChild(heart);
  setTimeout(() => heart.remove(), (dur + delay + 1) * 1000);
}

/* Burst hearts from center (used on unlock / envelope open) */
function burstHearts(count) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => spawnHeart(), i * 80);
  }
}

/* ================================================================
   PARTICLE CANVAS
   ================================================================ */
function initParticles() {
  const canvas = dom.particleCanvas;
  if (!canvas) return;

  const ctx    = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  resize();
  window.addEventListener('resize', resize);

  // Build particles
  state.particles = Array.from({ length: CONFIG.particleCount }, () =>
    createParticle(W, H)
  );

  function tick() {
    ctx.clearRect(0, 0, W, H);

    state.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      p.opacity = Math.sin((p.life / p.maxLife) * Math.PI) * p.maxOpacity;

      if (p.life <= 0) resetParticle(p, W, H);

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle   = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur  = 6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    state.animFrameId = requestAnimationFrame(tick);
  }

  tick();
}

function createParticle(W, H) {
  const colors = [
    'rgba(232, 160, 180, 0.9)',
    'rgba(212, 175, 122, 0.8)',
    'rgba(255, 200, 220, 0.7)',
    'rgba(255, 255, 255, 0.5)',
    'rgba(194, 96, 122, 0.7)',
  ];
  const maxLife = 200 + Math.random() * 300;
  return {
    x:          Math.random() * (W || window.innerWidth),
    y:          Math.random() * (H || window.innerHeight),
    r:          0.4 + Math.random() * 1.8,
    vx:         (Math.random() - 0.5) * 0.4,
    vy:         -(0.1 + Math.random() * 0.5),
    color:      colors[Math.floor(Math.random() * colors.length)],
    life:       Math.random() * maxLife,
    maxLife,
    decay:      0.5 + Math.random() * 0.8,
    opacity:    0,
    maxOpacity: 0.3 + Math.random() * 0.7,
  };
}

function resetParticle(p, W, H) {
  const fresh = createParticle(W, H);
  fresh.y = H + 10;
  fresh.life = 0;
  Object.assign(p, fresh);
}

/* ================================================================
   MOUSE GLOW
   ================================================================ */
function initMouseGlow() {
  if (!dom.mouseGlow) return;

  let mx = -999, my = -999;
  let cx = -999, cy = -999;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  });

  document.addEventListener('mouseleave', () => {
    dom.mouseGlow.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    dom.mouseGlow.style.opacity = '1';
  });

  function glowTick() {
    // Smooth lerp follow
    cx += (mx - cx) * 0.08;
    cy += (my - cy) * 0.08;
    dom.mouseGlow.style.left = cx + 'px';
    dom.mouseGlow.style.top  = cy + 'px';
    requestAnimationFrame(glowTick);
  }

  glowTick();
}

/* ================================================================
   MUSIC BUTTON
   ================================================================ */
function initMusicButton() {
  if (!dom.musicBtn) return;

  dom.musicBtn.addEventListener('click', toggleMusic);
}

function toggleMusic() {
  if (!state.audio) {
    state.audio = new Audio(CONFIG.musicFile);
    state.audio.loop   = true;
    state.audio.volume = CONFIG.musicVolume;

    state.audio.addEventListener('error', () => {
      /* Silently ignore missing music file —
         REPLACE music/background.mp3 with your own file */
      state.audio = null;
      state.musicPlaying = false;
      updateMusicBtn();
    });
  }

  if (state.musicPlaying) {
    state.audio.pause();
    state.musicPlaying = false;
  } else {
    const playPromise = state.audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => { state.musicPlaying = true; updateMusicBtn(); })
        .catch(() => { state.musicPlaying = false; updateMusicBtn(); });
    }
  }

  updateMusicBtn();
}

function updateMusicBtn() {
  if (!dom.musicBtn) return;
  dom.musicBtn.classList.toggle('playing', state.musicPlaying);
  const label = dom.musicBtn.querySelector('.music-label');
  if (label) label.textContent = state.musicPlaying ? 'Pause' : 'Music';
  const icon = dom.musicBtn.querySelector('.music-icon');
  if (icon) icon.textContent = state.musicPlaying ? '♫' : '♪';
}

/* ================================================================
   SMOOTH REVEAL TRANSITIONS (utility)
   ================================================================ */
function revealElement(el, delay = 0) {
  if (!el) return;
  setTimeout(() => {
    el.style.opacity   = '1';
    el.style.transform = 'translateY(0)';
  }, delay);
}

/* ================================================================
   CLEANUP ON UNLOAD
   ================================================================ */
window.addEventListener('beforeunload', () => {
  if (state.animFrameId) cancelAnimationFrame(state.animFrameId);
  if (state.audio) state.audio.pause();
  if (state.intersectionObserver) state.intersectionObserver.disconnect();
});

/* ================================================================
   FOLDER STRUCTURE & SETUP GUIDE
   ================================================================

   📁 love-letter/
   ├── index.html          ← main HTML file
   ├── style.css           ← all styles
   ├── script.js           ← all JavaScript (you are here)
   ├── 📁 images/
   │   ├── hero.jpg        ← large banner photo at top of letter
   │   ├── photo1.jpg      ← gallery photo 1
   │   ├── photo2.jpg      ← gallery photo 2
   │   └── photo3.jpg      ← gallery photo 3
   └── 📁 music/
       └── background.mp3  ← background music (optional)

   ── HOW TO CUSTOMIZE ──────────────────────────────────────────

   1. OPEN script.js and edit the CONFIG object at the top.
      • Change CONFIG.password to your secret word/date
      • Change CONFIG.recipientName to your partner's name
      • Change CONFIG.senderName to your name
      • Edit CONFIG.letterParagraphs — each string = one paragraph
      • Edit CONFIG.closingQuote

   2. IMAGES — replace the placeholder files:
      • images/hero.jpg   → a beautiful photo of you two
      • images/photo1.jpg → memory 1
      • images/photo2.jpg → memory 2
      • images/photo3.jpg → memory 3
      (Recommended size: 1200×800px or similar, JPEG)

   3. MUSIC — drop your MP3 into music/background.mp3
      (Any soft instrumental or romantic song works)

   4. OPEN index.html in any browser — no server needed!

   ── PASSWORD EXAMPLES ─────────────────────────────────────────
      • A date:     '12052019'
      • A nickname: 'sunshine'
      • A phrase:   'iloveyou'
      Change CONFIG.password and the hint text in index.html.

   ── GALLERY CAPTIONS ──────────────────────────────────────────
      Edit the .gallery-caption text directly in index.html.

   ================================================================ */