/* ========================================================================
   LOVE PROJECT — GALAXY HEART EDITION — script.js
   Pure vanilla JS. No dependencies.
   ======================================================================== */

(() => {
  'use strict';

  /* ---------------------------------------------------------------------
     UTILITIES
  --------------------------------------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const rand = (min, max) => Math.random() * (max - min) + min;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     PRELOADER
  --------------------------------------------------------------------- */
  function initPreloader() {
    const preloader = $('#preloader');
    const fill = $('#preloaderFill');
    let progress = 0;
    const interval = setInterval(() => {
      progress += rand(6, 16);
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          preloader.classList.add('hidden');
          document.body.style.overflow = '';
          startAmbientAfterLoad();
        }, 350);
      }
      fill.style.width = progress + '%';
    }, 180);
  }

  function startAmbientAfterLoad() {
    if (!prefersReducedMotion) {
      setInterval(spawnAmbientHeart, 2000);
    }
    revealVisibleOnLoad();
  }

  /* ---------------------------------------------------------------------
     CUSTOM CURSOR
  --------------------------------------------------------------------- */
  function initCursor() {
    const dot = $('#cursorDot');
    const glow = $('#cursorGlow');
    if (!dot || !glow) return;
    if (window.matchMedia('(hover: none)').matches) return;

    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let glowX = mouseX, glowY = mouseY;
    const cursorEmojis = ['💗', '✨', '💕', '🌸'];
    let lastSwap = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    });

    function animateGlow() {
      glowX += (mouseX - glowX) * 0.12;
      glowY += (mouseY - glowY) * 0.12;
      glow.style.transform = `translate(${glowX}px, ${glowY}px)`;
      requestAnimationFrame(animateGlow);
    }
    animateGlow();

    const hoverables = 'button, .envelope, .reason-card, a, .secret-btn, .generator-btn, .funny-heart-btn, .gift-box, .quiz-option';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverables)) {
        dot.classList.add('hovering');
        const now = Date.now();
        if (now - lastSwap > 150) {
          dot.textContent = cursorEmojis[Math.floor(Math.random() * cursorEmojis.length)];
          lastSwap = now;
        }
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverables)) {
        dot.classList.remove('hovering');
        dot.textContent = '💗';
      }
    });
  }

  /* ---------------------------------------------------------------------
     BACKGROUND CANVAS — ambient drifting starlight (whole page)
  --------------------------------------------------------------------- */
  function initBgCanvas() {
    const canvas = $('#bgCanvas');
    const ctx = canvas.getContext('2d');
    let w, h, particles = [];
    let mouseX = 0.5, mouseY = 0.5;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const colors = ['255,79,172', '185,104,255', '255,209,102', '255,255,255'];
    const COUNT = Math.min(100, Math.floor((window.innerWidth * window.innerHeight) / 10000));
    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: rand(0.6, 2.2),
        baseAlpha: rand(0.2, 0.7),
        tw: rand(0, Math.PI * 2),
        speed: rand(0.15, 0.5),
        parallax: rand(0.2, 1),
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX / w;
      mouseY = e.clientY / h;
    });

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const offX = (mouseX - 0.5) * 24;
      const offY = (mouseY - 0.5) * 24;

      for (const p of particles) {
        p.tw += 0.015;
        const alpha = p.baseAlpha * (0.55 + 0.45 * Math.sin(p.tw));
        const px = p.x + offX * p.parallax;
        const py = p.y + offY * p.parallax;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color},${alpha})`;
        ctx.fill();

        p.y -= p.speed * 0.06;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------------------------------------------------------------------
     GALAXY HEART — signature canvas: spiral disk + particle heart above it
  --------------------------------------------------------------------- */
  function initGalaxyHeart() {
    const canvas = $('#galaxyCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let running = false;
    let rafId = null;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
    }

    let diskParticles = [];
    let heartParticles = [];

    function buildParticles() {
      const diskCount = window.innerWidth < 640 ? 130 : 220;
      const heartCount = window.innerWidth < 640 ? 90 : 150;
      const maxRadius = Math.min(w, h) * 0.46;

      diskParticles = [];
      const golden = 2.399963;
      for (let i = 0; i < diskCount; i++) {
        const radius = maxRadius * Math.sqrt(i / diskCount);
        const angle = i * golden;
        const colorPick = Math.random();
        let color;
        if (colorPick < 0.4) color = '255,110,180';
        else if (colorPick < 0.72) color = '190,120,255';
        else color = '255,210,120';
        diskParticles.push({
          baseAngle: angle,
          radius,
          size: rand(0.6, 2.4),
          alpha: rand(0.25, 0.9),
          color,
          speedMul: rand(0.6, 1.4)
        });
      }

      heartParticles = [];
      const heartScale = Math.min(w, h) * 0.017;
      for (let i = 0; i < heartCount; i++) {
        const t = rand(0, Math.PI * 2);
        const rFactor = Math.sqrt(Math.random());
        const xt = 16 * Math.pow(Math.sin(t), 3);
        const yt = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        heartParticles.push({
          x: xt * heartScale * rFactor,
          y: yt * heartScale * rFactor,
          size: rand(0.9, 2.4),
          alpha: rand(0.55, 1),
          phase: rand(0, Math.PI * 2)
        });
      }
    }

    function draw(time) {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h * 0.66;
      const heartCy = h * 0.26;

      // ambient glow behind heart
      const glowHeart = ctx.createRadialGradient(cx, heartCy, 4, cx, heartCy, w * 0.4);
      glowHeart.addColorStop(0, 'rgba(255,90,170,0.32)');
      glowHeart.addColorStop(1, 'rgba(255,90,170,0)');
      ctx.fillStyle = glowHeart;
      ctx.beginPath();
      ctx.arc(cx, heartCy, w * 0.4, 0, Math.PI * 2);
      ctx.fill();

      // ambient glow disk
      const glowDisk = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.46);
      glowDisk.addColorStop(0, 'rgba(180,70,220,0.22)');
      glowDisk.addColorStop(1, 'rgba(180,70,220,0)');
      ctx.fillStyle = glowDisk;
      ctx.beginPath();
      ctx.ellipse(cx, cy, w * 0.46, h * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();

      // beam connecting disk to heart
      const beamGrad = ctx.createLinearGradient(cx, cy, cx, heartCy);
      beamGrad.addColorStop(0, 'rgba(255,255,255,0.55)');
      beamGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy);
      ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx + 2, heartCy);
      ctx.lineTo(cx - 2, heartCy);
      ctx.closePath();
      ctx.fill();

      // disk particles (spiral galaxy)
      for (let i = 0; i < diskParticles.length; i++) {
        const p = diskParticles[i];
        const angle = p.baseAngle + time * 0.00018 * p.speedMul;
        const rx = p.radius;
        const ry = p.radius * 0.3;
        const x = cx + Math.cos(angle) * rx;
        const y = cy + Math.sin(angle) * ry;
        const twinkle = 0.5 + 0.5 * Math.sin(time * 0.002 + i);
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha * twinkle})`;
        ctx.fill();
      }

      // dark core of the vortex
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.05);
      core.addColorStop(0, 'rgba(10,2,10,0.95)');
      core.addColorStop(1, 'rgba(10,2,10,0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.05, 0, Math.PI * 2);
      ctx.fill();

      // heart particles
      for (let i = 0; i < heartParticles.length; i++) {
        const hp = heartParticles[i];
        const twinkle = 0.6 + 0.4 * Math.sin(time * 0.003 + hp.phase);
        const jitterX = Math.sin(time * 0.001 + i) * 1.2;
        const jitterY = Math.cos(time * 0.0012 + i) * 1.2;
        const x = cx + hp.x + jitterX;
        const y = heartCy + hp.y + jitterY;
        ctx.beginPath();
        ctx.arc(x, y, hp.size, 0, Math.PI * 2);
        const g = 130 + Math.floor(60 * twinkle);
        const b = 170 + Math.floor(40 * twinkle);
        ctx.fillStyle = `rgba(255,${g},${b},${hp.alpha * twinkle})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    function start() {
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(draw);
    }
    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
    }

    resize();
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) start();
        else stop();
      });
    }, { threshold: 0.15 });
    observer.observe(canvas.parentElement);
  }

  /* ---------------------------------------------------------------------
     AMBIENT FLOATING STICKERS (DOM based, whole page)
  --------------------------------------------------------------------- */
  function spawnAmbientHeart() {
    const el = document.createElement('div');
    el.className = 'floating-heart-ambient';
    const emojis = ['❤️', '💛', '💫', '✨', '🌸', '💗'];
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = rand(2, 96) + 'vw';
    el.style.bottom = '-40px';
    el.style.setProperty('--drift', rand(-80, 80) + 'px');
    const duration = rand(9, 16);
    el.style.animationDuration = duration + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000 + 200);
  }

  /* ---------------------------------------------------------------------
     SCROLL REVEAL
  --------------------------------------------------------------------- */
  function initScrollReveal() {
    const targets = $$('.reveal-up');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -60px 0px' });
    targets.forEach((t) => observer.observe(t));
  }

  function revealVisibleOnLoad() {
    $$('.scene-hero .reveal-up').forEach((el) => el.classList.add('in-view'));
  }

  /* ---------------------------------------------------------------------
     SCENE PROGRESS BAR
  --------------------------------------------------------------------- */
  function initSceneProgress() {
    const fill = $('#sceneProgressFill');
    function update() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      fill.style.width = pct + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ---------------------------------------------------------------------
     SMOOTH START BUTTON
  --------------------------------------------------------------------- */
  function initStartBtn() {
    const btn = $('#startBtn');
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      addRipple(e, btn);
      $('#scene-2').scrollIntoView({ behavior: 'smooth' });
    });
  }

  function addRipple(e, btn) {
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const size = Math.max(rect.width, rect.height) * 1.4;
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  }

  /* ---------------------------------------------------------------------
     TYPING EFFECT
  --------------------------------------------------------------------- */
  function initTyping() {
    const el = $('#typingText');
    const cursor = $('#typingCursor');
    if (!el) return;

    const fullText = 'Иногда самые важные вещи проще написать, чем сказать вслух. Так что дай мне немного времени — я хочу сделать это правильно 🍯';
    let index = 0;
    let started = false;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !started) {
          started = true;
          typeNext();
        }
      });
    }, { threshold: 0.5 });
    observer.observe($('#scene-3'));

    function typeNext() {
      if (index <= fullText.length) {
        el.textContent = fullText.slice(0, index);
        index++;
        const char = fullText[index - 1];
        const delay = char === ',' || char === '.' ? rand(120, 220) : rand(24, 58);
        setTimeout(typeNext, delay);
      } else {
        cursor.style.animationDuration = '0.9s';
      }
    }
  }

  /* ---------------------------------------------------------------------
     ENVELOPE
  --------------------------------------------------------------------- */
  function initEnvelope() {
    const envelope = $('#envelope');
    const hint = $('#envelopeHint');
    if (!envelope) return;
    envelope.setAttribute('tabindex', '0');
    envelope.setAttribute('role', 'button');
    envelope.setAttribute('aria-label', 'открыть письмо');

    function open() {
      if (envelope.classList.contains('open')) return;
      envelope.classList.add('open');
      hint.classList.add('hidden');
      burstHeartsFrom(envelope, 16);
    }
    envelope.addEventListener('click', open);
    envelope.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  }

  /* ---------------------------------------------------------------------
     REASON CARDS FLIP
  --------------------------------------------------------------------- */
  function initReasonCards() {
    $$('.reason-card').forEach((card) => {
      card.setAttribute('tabindex', '0');
      card.addEventListener('click', () => card.classList.toggle('flipped'));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.classList.toggle('flipped');
        }
      });
    });
  }

  /* ---------------------------------------------------------------------
     FUNNY MESSAGE GENERATOR
  --------------------------------------------------------------------- */
  const funnyMessages = [
    'Ты — единственный человек, ради которого я готов встать с дивана посреди фильма.',
    'Официально заявляю: твой смех — лучший звук в моём плейлисте.',
    'Если бы обнимашки с тобой были видом спорта, я был бы чемпионом мира.',
    'Ты как WiFi — без тебя всё работает медленнее.',
    'Мысленно я сейчас держу тебя за руку. Технически это не считово, но по ощущениям — да.',
    'Ты единственная причина, по которой я проверяю телефон каждые пять минут.',
    'Если бы существовала кнопка «телепортироваться к любимой», я бы её уже стёр от частого нажатия.',
    'Ты делаешь даже поход за хлебом похожим на приключение.',
    'Мой внутренний список дел сегодня: 1. Думать о тебе. 2. Всё остальное.',
    'Ты — единственный человек, ради которого я готов проиграть в споре просто чтобы увидеть твою довольную улыбку.',
    'Если б любовь измеряли в мемах, я бы отправил тебе их миллион.',
    'Ты настолько классная, что я иногда забываю, что хотел сказать. Именно поэтому это сообщение почти без смысла.'
  ];
  let usedFunny = [];

  function initFunny() {
    const btn = $('#funnyHeartBtn');
    const display = $('#funnyDisplay');
    const countEl = $('#funnyCount');
    if (!btn) return;
    let count = 0;

    btn.addEventListener('click', () => {
      count++;
      countEl.textContent = count;
      if (usedFunny.length === funnyMessages.length) usedFunny = [];
      let pick;
      do {
        pick = funnyMessages[Math.floor(Math.random() * funnyMessages.length)];
      } while (usedFunny.includes(pick) && usedFunny.length < funnyMessages.length);
      usedFunny.push(pick);

      display.classList.remove('pop');
      void display.offsetWidth;
      display.textContent = pick;
      display.classList.add('pop');

      spawnMiniHeartBurst(btn);
    });
  }

  /* ---------------------------------------------------------------------
     LOVE COUNTER
  --------------------------------------------------------------------- */
  function initCounter() {
    const dEl = $('#cDays'), hEl = $('#cHours'), mEl = $('#cMins'), sEl = $('#cSecs');
    if (!dEl) return;
    const start = new Date();

    function pad(n) { return String(n).padStart(2, '0'); }

    function tick() {
      const now = new Date();
      let diff = Math.floor((now - start) / 1000);
      const days = Math.floor(diff / 86400); diff -= days * 86400;
      const hours = Math.floor(diff / 3600); diff -= hours * 3600;
      const mins = Math.floor(diff / 60); diff -= mins * 60;
      const secs = diff;
      dEl.textContent = pad(days);
      hEl.textContent = pad(hours);
      mEl.textContent = pad(mins);
      sEl.textContent = pad(secs);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------------------------------------------------------------
     LOVE LANGUAGE QUIZ
  --------------------------------------------------------------------- */
  function initQuiz() {
    const options = $$('.quiz-option');
    const resultEl = $('#quizResult');
    if (!options.length) return;

    options.forEach((opt) => {
      opt.addEventListener('click', () => {
        options.forEach((o) => o.classList.remove('selected'));
        opt.classList.add('selected');
        resultEl.innerHTML = `<div class="quiz-result-inner"><p>${opt.dataset.result}</p></div>`;
        resultEl.classList.add('open');
        burstHeartsFrom(opt, 10);
      });
    });
  }

  /* ---------------------------------------------------------------------
     HEART RAIN
  --------------------------------------------------------------------- */
  function initRain() {
    const btn = $('#rainBtn');
    const layer = $('#confettiLayer');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const emojis = ['❤️', '💛', '💗', '💕', '💖', '✨', '🌸', '⭐'];
      const total = 65;
      for (let i = 0; i < total; i++) {
        setTimeout(() => {
          const el = document.createElement('div');
          el.className = 'confetti-heart';
          el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
          el.style.left = rand(0, 100) + 'vw';
          el.style.fontSize = rand(0.8, 1.9) + 'rem';
          const duration = rand(3.5, 6.5);
          el.style.animationDuration = duration + 's';
          layer.appendChild(el);
          setTimeout(() => el.remove(), duration * 1000 + 300);
        }, i * 40);
      }
    });
  }

  /* ---------------------------------------------------------------------
     WISH SCENE — shooting stars on click
  --------------------------------------------------------------------- */
  function initWish() {
    const scene = $('#scene-11');
    const sky = $('#wishSky');
    if (!scene) return;
    scene.addEventListener('click', (e) => {
      const rect = scene.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const star = document.createElement('div');
      star.className = 'shooting-star';
      star.style.left = x + 'px';
      star.style.top = y + 'px';
      sky.appendChild(star);
      setTimeout(() => star.remove(), 1500);
      burstHeartsFrom(e.target, 4, e.clientX, e.clientY);
    });
  }

  /* ---------------------------------------------------------------------
     GIFT BOX
  --------------------------------------------------------------------- */
  function initGift() {
    const box = $('#giftBox');
    const hint = $('#giftHint');
    if (!box) return;
    box.setAttribute('tabindex', '0');
    box.setAttribute('role', 'button');
    box.setAttribute('aria-label', 'открыть подарок');

    function open() {
      if (box.classList.contains('open')) return;
      box.classList.add('open');
      hint.classList.add('hidden');
      burstHeartsFrom(box, 20);
    }
    box.addEventListener('click', open);
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  }

  /* ---------------------------------------------------------------------
     SECRET BUTTON
  --------------------------------------------------------------------- */
  function initSecret() {
    const btn = $('#secretBtn');
    const reveal = $('#secretReveal');
    if (!btn) return;
    let opened = false;
    btn.addEventListener('click', () => {
      opened = !opened;
      reveal.classList.toggle('open', opened);
      btn.textContent = opened ? '❤' : '?';
      if (opened) burstHeartsFrom(btn, 20);
    });
  }

  /* ---------------------------------------------------------------------
     HEART GENERATOR
  --------------------------------------------------------------------- */
  function initGenerator() {
    const btn = $('#generatorBtn');
    const countEl = $('#generatorCount');
    if (!btn) return;
    let count = 0;
    btn.addEventListener('click', (e) => {
      count++;
      countEl.textContent = count;
      burstHeartsFrom(btn, 18, e.clientX, e.clientY);
      btn.style.transform = 'scale(0.85)';
      setTimeout(() => { btn.style.transform = ''; }, 180);
    });
  }

  /* ---------------------------------------------------------------------
     HEART EXPLOSION HELPERS
  --------------------------------------------------------------------- */
  function burstHeartsFrom(refEl, amount = 12, clientX, clientY) {
    const layer = $('#explosionLayer');
    let originX, originY;
    if (typeof clientX === 'number') {
      originX = clientX; originY = clientY;
    } else {
      const rect = refEl.getBoundingClientRect();
      originX = rect.left + rect.width / 2;
      originY = rect.top + rect.height / 2;
    }
    const emojis = ['❤️', '💛', '💗', '✨', '💫', '🌸'];
    for (let i = 0; i < amount; i++) {
      const el = document.createElement('div');
      el.className = 'explosion-heart';
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const angle = rand(0, Math.PI * 2);
      const dist = rand(60, 220);
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      el.style.left = originX + 'px';
      el.style.top = originY + 'px';
      el.style.setProperty('--tx', tx + 'px');
      el.style.setProperty('--ty', ty + 'px');
      el.style.setProperty('--rot', rand(-180, 180) + 'deg');
      el.style.fontSize = rand(0.9, 1.9) + 'rem';
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1200);
    }
  }

  function spawnMiniHeartBurst(refEl) {
    burstHeartsFrom(refEl, 8);
  }

  /* ---------------------------------------------------------------------
     REPLAY BUTTON
  --------------------------------------------------------------------- */
  function initReplay() {
    const btn = $('#replayBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------------------------------------------------------------
     SOUND TOGGLE (visual state only — no external audio asset bundled)
  --------------------------------------------------------------------- */
  function initSoundToggle() {
    const btn = $('#soundToggle');
    if (!btn) return;
    const onIcon = $('.icon-on', btn);
    const offIcon = $('.icon-off', btn);
    let muted = true;
    onIcon.style.display = 'none';
    offIcon.style.display = 'block';

    btn.addEventListener('click', () => {
      muted = !muted;
      onIcon.style.display = muted ? 'none' : 'block';
      offIcon.style.display = muted ? 'block' : 'none';
      btn.style.transform = 'scale(0.9)';
      setTimeout(() => btn.style.transform = '', 150);
    });
  }

  /* ---------------------------------------------------------------------
     RIPPLE ON ALL .btn ELEMENTS
  --------------------------------------------------------------------- */
  function initGlobalRipples() {
    $$('.btn').forEach((btn) => {
      btn.addEventListener('click', (e) => addRipple(e, btn));
    });
  }

  /* ---------------------------------------------------------------------
     INIT
  --------------------------------------------------------------------- */
  function init() {
    document.body.style.overflow = 'hidden';
    initPreloader();
    initCursor();
    initBgCanvas();
    initGalaxyHeart();
    initScrollReveal();
    initSceneProgress();
    initStartBtn();
    initTyping();
    initEnvelope();
    initReasonCards();
    initFunny();
    initCounter();
    initQuiz();
    initRain();
    initWish();
    initGift();
    initSecret();
    initGenerator();
    initReplay();
    initSoundToggle();
    initGlobalRipples();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
