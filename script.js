(() => {
  'use strict';

  // Cegah menu konteks dan aksi salin/potong pada konten halaman.
  ['contextmenu', 'copy', 'cut'].forEach((eventName) => {
    document.addEventListener(eventName, (event) => event.preventDefault());
  });

  // --- Intro Curtain (Grand Entrance) ---
  const introCurtain = document.getElementById('introCurtain');
  const openCurtainBtn = document.getElementById('openCurtainBtn');
  const introBackground = [...document.body.children].filter((child) => child !== introCurtain);
  introBackground.forEach((child) => { child.inert = true; });
  openCurtainBtn?.focus({ preventScroll: true });
  openCurtainBtn?.addEventListener('click', () => {
    // Browsers may restore the previous scroll position after a reload.
    // Reset it before dismissing the curtain so every reveal starts at the top.
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    root.classList.remove('intro-locked');
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previousScrollBehavior;
    introBackground.forEach((child) => { child.inert = false; });
    openCurtainBtn?.blur();
    introCurtain?.setAttribute('aria-hidden', 'true');
    introCurtain?.classList.add('curtain-hide');
    burst(window.innerWidth / 2, window.innerHeight * 0.45, 130);
    if (!isPlaying && musicToggle) {
      musicToggle.click();
    }
  });
  introCurtain?.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    event.preventDefault();
    openCurtainBtn?.focus();
  });

  // --- Toast Helper ---
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  // --- Lightweight Synthesized SFX (Web Audio API, always active) ---
  let audioCtx = null;

  function getAudioContext(preserveSession = false) {
    if (!preserveSession && !micStream && navigator.audioSession && navigator.audioSession.type !== 'playback') {
      try { navigator.audioSession.type = 'playback'; } catch (_) { /* ignore */ }
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playSfx(type) {
    const ac = getAudioContext();
    if (!ac) return;
    const now = ac.currentTime;

    if (type === 'blow') {
      const bufferSize = Math.floor(ac.sampleRate * 0.14);
      const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ac.createBufferSource();
      noise.buffer = buffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + 0.14);
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      noise.connect(filter).connect(gain).connect(ac.destination);
      noise.start(now);
      noise.stop(now + 0.15);
    } else if (type === 'chime') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.001, now + idx * 0.09);
        gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.55);
        osc.connect(gain).connect(ac.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.6);
      });
    } else if (type === 'envelope') {
      const bufferSize = Math.floor(ac.sampleRate * 0.12);
      const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }
      const noise = ac.createBufferSource();
      noise.buffer = buffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, now);
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      noise.connect(filter).connect(gain).connect(ac.destination);
      noise.start(now);
      noise.stop(now + 0.13);

      const osc = ac.createOscillator();
      const oscGain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, now + 0.06);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.22);
      oscGain.gain.setValueAtTime(0.001, now + 0.06);
      oscGain.gain.linearRampToValueAtTime(0.06, now + 0.09);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(oscGain).connect(ac.destination);
      osc.start(now + 0.06);
      osc.stop(now + 0.34);
    }
  }

  // --- Live Baby Countdown (HPL: 11 Februari 2027) ---
  const BABY_DUE_DATE = new Date('2027-02-11T00:00:00+07:00');
  const countdownTitle = document.getElementById('countdownTitle');
  const countdownSubtitle = document.getElementById('countdownSubtitle');
  const countdownUnits = document.getElementById('countdownUnits');
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');
  let countdownTimer = null;

  const countdownPrev = new WeakMap();

  function setCountdownUnit(el, value) {
    const formatted = String(value).padStart(2, '0');
    const prev = countdownPrev.get(el);
    if (prev === formatted) return;

    const chars = [...formatted];
    const existingSlots = [...el.querySelectorAll('.cd-digit')];

    if (!prev || existingSlots.length !== chars.length) {
      el.innerHTML = '';
      chars.forEach((ch) => {
        const slot = document.createElement('span');
        slot.className = 'cd-digit';
        const inner = document.createElement('span');
        inner.textContent = ch;
        slot.appendChild(inner);
        el.appendChild(slot);
      });
      countdownPrev.set(el, formatted);
      return;
    }

    chars.forEach((ch, idx) => {
      if (prev[idx] === ch) return;
      const slot = existingSlots[idx];
      slot.querySelectorAll('.digit-exit').forEach((old) => old.remove());
      const current = slot.querySelector('span:not(.digit-exit)');
      if (current) {
        current.classList.remove('digit-enter');
        current.classList.add('digit-exit');
        current.addEventListener('animationend', () => oldSafeRemove(current), { once: true });
      }
      const next = document.createElement('span');
      next.className = 'digit-enter';
      next.textContent = ch;
      slot.appendChild(next);
    });
    countdownPrev.set(el, formatted);
  }

  function oldSafeRemove(node) {
    if (node && node.parentNode) node.remove();
  }

  function updateBabyCountdown() {
    if (!countdownUnits || !cdDays || !cdHours || !cdMinutes || !cdSeconds) return;
    const now = Date.now();
    const diff = BABY_DUE_DATE.getTime() - now;
    if (diff <= 0) {
      if (countdownTitle) countdownTitle.textContent = 'Hari Bahagia Telah Tiba! 🎉👶';
      if (countdownSubtitle) {
        countdownSubtitle.textContent = 'Semoga persalinan Mbak Sisi lancar, sehat ibu dan si kecil, serta penuh berkah! Aamiin 🤍';
      }
      countdownUnits.classList.add('hidden');
      if (countdownTimer) {
        clearTimeout(countdownTimer);
        countdownTimer = null;
      }
      return;
    }
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / (60 * 60 * 24));
    const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    setCountdownUnit(cdDays, days);
    setCountdownUnit(cdHours, hours);
    setCountdownUnit(cdMinutes, minutes);
    setCountdownUnit(cdSeconds, seconds);

    const nextTickDelay = 1000 - (now % 1000) + 15;
    countdownTimer = setTimeout(updateBabyCountdown, nextTickDelay);
  }
  updateBabyCountdown();

  // --- Confetti Engine ---
  const canvas = document.getElementById('confetti');
  const ctx = canvas.getContext('2d');
  let pieces = [];
  let raf = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth * window.devicePixelRatio;
    canvas.height = window.innerHeight * window.devicePixelRatio;
    ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function getThemeColors() {
    const themePalettes = {
      berry: ['#ff6b8b', '#ffb703', '#1fb8a6', '#8b5cf6', '#ff8e6e', '#ffd166', '#ec4899'],
      sunset: ['#ff7b54', '#ffb26b', '#f45b69', '#ffd56b', '#2ec4b6', '#ff9f1c'],
      mint: ['#10b981', '#06b6d4', '#a855f7', '#ec4899', '#f59e0b', '#34d399'],
      candy: ['#f472b6', '#38bdf8', '#818cf8', '#facc15', '#34d399', '#fb7185'],
      rosegold: ['#c96f98', '#e8b48c', '#b5838d', '#9d75cb', '#f0d2b6'],
      midnight: ['#ff7597', '#a78bfa', '#ffd166', '#2dd4bf', '#ff9f68']
    };
    const currentTheme = document.body.dataset.theme || 'berry';
    return themePalettes[currentTheme] || themePalettes.berry;
  }

  function burst(originX = window.innerWidth / 2, originY = window.innerHeight * 0.42, count = 110) {
    const colors = getThemeColors();
    for (let i = 0; i < count; i++) {
      pieces.push({
        x: originX,
        y: originY,
        vx: (Math.random() - 0.5) * 12,
        vy: Math.random() * -11 - 2,
        size: Math.random() * 7 + 4,
        life: 115 + Math.random() * 35,
        maxLife: 150,
        gravity: 0.18,
        drag: 0.99,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
        shape: Math.random() > 0.65 ? 'circle' : 'rect'
      });
    }
    if (!raf) animateConfetti();
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    pieces = pieces.filter((p) => p.life-- > 0);
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity ?? 0.18;
      p.vx *= p.drag ?? 0.99;
      p.rot += p.vRot;

      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life / 28);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      }
      ctx.restore();
    }
    if (pieces.length) {
      raf = requestAnimationFrame(animateConfetti);
    } else {
      cancelAnimationFrame(raf);
      raf = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function fireworks(rounds = 5) {
    for (let i = 0; i < rounds; i++) {
      setTimeout(() => {
        const fx = window.innerWidth * (0.2 + Math.random() * 0.6);
        const fy = window.innerHeight * (0.2 + Math.random() * 0.35);
        burst(fx, fy, 75);
      }, i * 240);
    }
  }

  // --- Scroll Progress, Active Nav & Back to Top ---
  const scrollProgress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const navLinks = document.querySelectorAll('.nav a[data-section], .mobile-nav a[href^="#"]');
  const getSectionId = (link) => link.dataset.section || link.hash.slice(1);
  const sections = [...new Set([...navLinks].map(getSectionId))]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function onScroll() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = `${progress}%`;
    backToTop?.classList.toggle('show', window.scrollY > 400);

    const scrollPos = window.scrollY + 180;
    let currentId = '';
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) currentId = sec.id;
    }
    navLinks.forEach((link) => {
      const isCurrent = getSectionId(link) === currentId;
      link.classList.toggle('active', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // --- Mobile Navigation ---
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      themePopover?.classList.remove('open');
      themeToggleBtn?.setAttribute('aria-expanded', 'false');
      themePopover?.setAttribute('aria-hidden', 'true');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
      mobileNav.setAttribute('aria-hidden', String(!open));
      if (open) mobileNav.querySelector('a')?.focus({ preventScroll: true });
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Buka menu');
        mobileNav.setAttribute('aria-hidden', 'true');
        menuToggle.focus({ preventScroll: true });
      });
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth <= 820) return;
      mobileNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Buka menu');
      mobileNav.setAttribute('aria-hidden', 'true');
    });
  }

  // --- Scroll Reveal ---
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // --- Topbar Confetti & Hero Cheers ---
  document.getElementById('confettiBtn')?.addEventListener('click', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.bottom + 10, 90);
    showToast('Yeay! Selamat ulang tahun ke-26, Mbak Sisi! 🎉');
  });

  // --- Custom Theme Palette Switcher ---
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themePopover = document.getElementById('themePopover');
  const themeOptions = [...document.querySelectorAll('.theme-option')];
  const themeNames = {
    berry: 'Berry Pop 🍓',
    sunset: 'Sunset Peach 🍑',
    mint: 'Mint & Lilac 🌿',
    candy: 'Cotton Candy 🍭',
    rosegold: 'Rose Gold ✨',
    midnight: 'Midnight Glow 🌙'
  };
  const themeMetaColors = {
    berry: '#ff6b8b',
    sunset: '#ff7b54',
    mint: '#10b981',
    candy: '#f472b6',
    rosegold: '#c96f98',
    midnight: '#161026'
  };
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(themeKey, notify = false) {
    if (!themeNames[themeKey]) themeKey = 'berry';
    if (themeKey === 'berry') {
      document.body.removeAttribute('data-theme');
    } else {
      document.body.setAttribute('data-theme', themeKey);
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', themeMetaColors[themeKey] || themeMetaColors.berry);
    }
    themeOptions.forEach((opt) => {
      opt.classList.toggle('active', opt.dataset.theme === themeKey);
      opt.setAttribute('aria-pressed', String(opt.dataset.theme === themeKey));
    });
    try {
      localStorage.setItem('dear_mbak_sisi_theme', themeKey);
    } catch (_) {
      // ignore storage errors
    }
    if (notify) {
      showToast(`Tema diganti ke ${themeNames[themeKey]}`);
    }
  }

  try {
    const savedTheme = localStorage.getItem('dear_mbak_sisi_theme');
    if (savedTheme) applyTheme(savedTheme, false);
  } catch (_) {
    // ignore storage errors
  }

  themeToggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    mobileNav?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Buka menu');
    mobileNav?.setAttribute('aria-hidden', 'true');
    const isOpen = themePopover?.classList.toggle('open');
    themeToggleBtn.setAttribute('aria-expanded', String(Boolean(isOpen)));
    themePopover?.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen) themeOptions[0]?.focus({ preventScroll: true });
  });

  themeOptions.forEach((opt) => {
    opt.addEventListener('click', () => {
      const selected = opt.dataset.theme || 'berry';
      applyTheme(selected, true);
      themePopover?.classList.remove('open');
      themeToggleBtn?.setAttribute('aria-expanded', 'false');
      themePopover?.setAttribute('aria-hidden', 'true');
      themeToggleBtn?.focus({ preventScroll: true });
      const rect = themeToggleBtn?.getBoundingClientRect();
      if (rect) burst(rect.left + rect.width / 2, rect.bottom + 10, 45);
    });
  });

  document.addEventListener('click', (e) => {
    if (themePopover?.classList.contains('open') && !e.target.closest('#themeSwitcher')) {
      themePopover.classList.remove('open');
      themeToggleBtn?.setAttribute('aria-expanded', 'false');
      themePopover.setAttribute('aria-hidden', 'true');
    }
    if (mobileNav?.classList.contains('open') && !e.target.closest('#mobileNav, #menuToggle')) {
      mobileNav.classList.remove('open');
      menuToggle?.setAttribute('aria-expanded', 'false');
      menuToggle?.setAttribute('aria-label', 'Buka menu');
      mobileNav.setAttribute('aria-hidden', 'true');
    }
  });

  // --- Secret Easter Egg (Click Brand 3x) ---
  const brandEl = document.querySelector('.brand');
  let brandClicks = 0;
  let brandResetTimer = null;
  brandEl?.addEventListener('click', (e) => {
    brandClicks += 1;
    clearTimeout(brandResetTimer);
    brandResetTimer = setTimeout(() => { brandClicks = 0; }, 1400);
    if (brandClicks >= 3) {
      e.preventDefault();
      brandClicks = 0;
      fireworks(5);
      showToast('🤫 Psst! Sehat selalu ya, Mas Izzat, Mbak Sisi, dan dedek bayi ♡ — Nararya');
    }
  });

  // --- Memory Gallery Lightbox ---
  const memoryGrid = document.getElementById('memoryGrid');
  const photoModal = document.getElementById('photoModal');
  const lightboxFrame = document.getElementById('lightboxFrame');
  const photoModalCounter = document.getElementById('photoModalCounter');
  let currentPhotoIndex = 0;
  let swipeStart = null;
  let lightboxRenderVersion = 0;

  function getMemoryCards() {
    return [...(memoryGrid?.querySelectorAll('.memory') || [])];
  }

  function preloadLightboxNeighbors(index, cards) {
    if (cards.length < 2) return;
    [-1, 1].forEach((offset) => {
      const neighbor = cards[(index + offset + cards.length) % cards.length];
      const neighborImg = neighbor?.querySelector('.photo img');
      if (!neighborImg) return;
      const preload = new Image();
      preload.decoding = 'async';
      preload.src = neighborImg.currentSrc || neighborImg.src;
    });
  }

  function renderLightboxAt(index, direction = 0) {
    const cards = getMemoryCards();
    if (!cards.length || !photoModal || !lightboxFrame) return;
    const wasOpen = photoModal.classList.contains('show');
    const renderVersion = ++lightboxRenderVersion;
    currentPhotoIndex = (index + cards.length) % cards.length;
    const card = cards[currentPhotoIndex];
    const img = card.querySelector('.photo img');

    if (img) {
      const source = img.currentSrc || img.src;
      const preload = new Image();
      preload.decoding = 'async';
      preload.src = source;
      if (!preload.complete || !preload.naturalWidth) {
        preload.addEventListener('load', () => {
          if (renderVersion === lightboxRenderVersion) renderLightboxAt(index, direction);
        }, { once: true });
        return;
      }

      photoModal.classList.add('show');
      photoModal.setAttribute('aria-hidden', 'false');
      const availableWidth = lightboxFrame.clientWidth || Math.max(1, window.innerWidth - 160);
      const availableHeight = lightboxFrame.clientHeight || Math.max(1, window.innerHeight - 150);
      const scale = Math.min(
        availableWidth / preload.naturalWidth,
        availableHeight / preload.naturalHeight,
        1
      );
      const clone = document.createElement('img');
      clone.src = source;
      clone.alt = img.alt || 'Foto kenangan';
      clone.className = 'lightbox-photo';
      clone.style.width = `${Math.round(preload.naturalWidth * scale)}px`;
      clone.style.height = `${Math.round(preload.naturalHeight * scale)}px`;
      if (direction) {
        lightboxFrame.querySelectorAll('.lightbox-photo-exit').forEach((photo) => photo.remove());
        const previousPhoto = lightboxFrame.querySelector('.lightbox-photo');
        if (previousPhoto) {
          clone.classList.add(direction > 0 ? 'lightbox-photo-enter-next' : 'lightbox-photo-enter-prev');
          previousPhoto.classList.add('lightbox-photo-exit');
          previousPhoto.addEventListener('animationend', () => previousPhoto.remove(), { once: true });
        } else {
          clone.classList.add('lightbox-photo-open');
        }
      } else {
        lightboxFrame.innerHTML = '';
        clone.classList.add('lightbox-photo-open');
      }
      lightboxFrame.appendChild(clone);
    } else {
      lightboxFrame.innerHTML = '';
      const placeholder = document.createElement('div');
      placeholder.className = 'lightbox-placeholder';
      placeholder.innerHTML = card.querySelector('.photo')?.innerHTML || '📷 Kenangan manis';
      lightboxFrame.appendChild(placeholder);
    }

    if (photoModalCounter) {
      photoModalCounter.textContent = `${currentPhotoIndex + 1} dari ${cards.length}`;
    }
    photoModal.classList.add('show');
    photoModal.setAttribute('aria-hidden', 'false');
    if (!wasOpen) document.getElementById('closePhotoX')?.focus({ preventScroll: true });
    preloadLightboxNeighbors(currentPhotoIndex, cards);
  }

  let lastMemoryTrigger = null;
  memoryGrid?.addEventListener('click', (e) => {
    const card = e.target.closest('.memory');
    if (!card) return;
    const idx = getMemoryCards().indexOf(card);
    lastMemoryTrigger = card;
    renderLightboxAt(idx >= 0 ? idx : 0);
  });

  memoryGrid?.addEventListener('keydown', (e) => {
    const card = e.target.closest('.memory');
    if (!card || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    const idx = getMemoryCards().indexOf(card);
    lastMemoryTrigger = card;
    renderLightboxAt(idx >= 0 ? idx : 0);
  });

  document.getElementById('photoPrevBtn')?.addEventListener('click', () => {
    renderLightboxAt(currentPhotoIndex - 1, -1);
  });
  document.getElementById('photoNextBtn')?.addEventListener('click', () => {
    renderLightboxAt(currentPhotoIndex + 1, 1);
  });

  lightboxFrame?.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) {
      swipeStart = null;
      return;
    }
    swipeStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });

  lightboxFrame?.addEventListener('touchend', (e) => {
    if (!swipeStart || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - swipeStart.x;
    const dy = e.changedTouches[0].clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    const direction = dx < 0 ? 1 : -1;
    renderLightboxAt(currentPhotoIndex + direction, direction);
  }, { passive: true });

  lightboxFrame?.addEventListener('touchcancel', () => { swipeStart = null; }, { passive: true });

  const closePhotoModal = () => {
    lightboxRenderVersion += 1;
    photoModal?.classList.remove('show');
    photoModal?.setAttribute('aria-hidden', 'true');
    lastMemoryTrigger?.focus({ preventScroll: true });
  };
  document.getElementById('closePhotoX')?.addEventListener('click', closePhotoModal);
  photoModal?.addEventListener('click', (e) => {
    if (e.target === photoModal) closePhotoModal();
  });

  document.addEventListener('keydown', (e) => {
    if (!photoModal?.classList.contains('show')) return;
    if (e.key === 'Escape') {
      closePhotoModal();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = [...photoModal.querySelectorAll('button:not([disabled])')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    if (e.key === 'ArrowLeft') renderLightboxAt(currentPhotoIndex - 1, -1);
    if (e.key === 'ArrowRight') renderLightboxAt(currentPhotoIndex + 1, 1);
  });

  let lightboxResizeFrame = 0;
  window.addEventListener('resize', () => {
    if (!photoModal?.classList.contains('show')) return;
    cancelAnimationFrame(lightboxResizeFrame);
    lightboxResizeFrame = requestAnimationFrame(() => renderLightboxAt(currentPhotoIndex));
  }, { passive: true });

  // --- Interactive Birthday Cake ---
  const candles = [...document.querySelectorAll('.candle')];
  const blowAllBtn = document.getElementById('blowAllBtn');
  const relightBtn = document.getElementById('relightBtn');
  const micBlowBtn = document.getElementById('micBlowBtn');
  const cakeMessage = document.getElementById('cakeMessage');

  let micStream = null;
  let micRaf = null;
  let micCooldown = 0;

  function ensureBgMusicPlaying() {
    if (isPlaying && !userPausedMusic && bgMusic && bgMusic.paused && !bgMusic.ended) {
      bgMusic.play().catch(() => {});
    }
  }

  function stopMicBlow(notify = false) {
    const hadMic = Boolean(micStream || micRaf);
    if (micRaf) {
      cancelAnimationFrame(micRaf);
      micRaf = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((track) => track.stop());
      micStream = null;
    }
    if (micBlowBtn) {
      micBlowBtn.classList.remove('listening');
      micBlowBtn.setAttribute('aria-pressed', 'false');
      micBlowBtn.textContent = 'Tiup dengan Mic 🎤';
    }
    if (hadMic) {
      if (navigator.audioSession) {
        try { navigator.audioSession.type = 'playback'; } catch (_) { /* ignore */ }
      }
      ensureBgMusicPlaying();
      setTimeout(ensureBgMusicPlaying, 180);
      setTimeout(ensureBgMusicPlaying, 500);
      if (notify) showToast('Mikrofon dimatikan 🎤');
    }
  }

  function updateCakeState() {
    const remaining = candles.filter((c) => !c.classList.contains('out')).length;
    if (remaining === 0) {
      if (cakeMessage) {
        cakeMessage.textContent = 'Yaaay! Semua lilin padam! Semoga Mbak Sisi sehat selalu, lancar sampai persalinan di bulan Februari nanti, dan semua doa baiknya terkabul! Aamiin ✨🎂';
      }
      blowAllBtn?.classList.add('hidden');
      relightBtn?.classList.remove('hidden');
      stopMicBlow(false);
      playSfx('chime');
      ensureBgMusicPlaying();
      setTimeout(ensureBgMusicPlaying, 200);
      fireworks(5);
    } else {
      if (cakeMessage) {
        cakeMessage.textContent = `Masih ada ${remaining} lilin menyala, klik lilinnya untuk meniup! 🕯️`;
      }
      blowAllBtn?.classList.remove('hidden');
      relightBtn?.classList.add('hidden');
    }
  }

  candles.forEach((candle) => {
    candle.addEventListener('click', () => {
      if (!candle.classList.contains('out')) {
        candle.classList.add('out');
        playSfx('blow');
        updateCakeState();
      }
    });
  });

  blowAllBtn?.addEventListener('click', () => {
    candles.forEach((c, idx) => {
      setTimeout(() => {
        if (!c.classList.contains('out')) {
          c.classList.add('out');
          playSfx('blow');
        }
        if (idx === candles.length - 1) updateCakeState();
      }, idx * 90);
    });
  });

  relightBtn?.addEventListener('click', () => {
    candles.forEach((c) => c.classList.remove('out'));
    if (cakeMessage) {
      cakeMessage.textContent = 'Ada 5 lilin menyala, ucapkan doa terbaikmu lalu tiup ya! 🎂';
    }
    blowAllBtn?.classList.remove('hidden');
    relightBtn?.classList.add('hidden');
  });

  micBlowBtn?.addEventListener('click', async () => {
    if (micStream) {
      stopMicBlow(true);
      return;
    }
    if (!candles.some((c) => !c.classList.contains('out'))) {
      showToast('Nyalakan lilin dulu sebelum meniup ya ✨');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast('Browser ini belum mendukung mikrofon. Klik lilinnya langsung ya! 🕯️');
      return;
    }
    try {
      if (navigator.audioSession) {
        try { navigator.audioSession.type = 'play-and-record'; } catch (_) { /* ignore */ }
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false
        }
      });
      const ac = getAudioContext(true);
      if (!ac) {
        stream.getTracks().forEach((t) => t.stop());
        showToast('Audio API tidak tersedia. Klik lilinnya langsung ya! 🕯️');
        return;
      }
      micStream = stream;
      ensureBgMusicPlaying();
      setTimeout(ensureBgMusicPlaying, 150);
      const source = ac.createMediaStreamSource(stream);
      const analyser = ac.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const startedAt = performance.now();
      const CALIBRATION_MS = 900;
      let baselineAvg = 60;
      let blowFrames = 0;
      let totalLow = 0;
      let samples = 0;

      micBlowBtn.classList.add('listening');
      micBlowBtn.setAttribute('aria-pressed', 'true');
      micBlowBtn.textContent = 'Tiup Sekarang... 🌬️';
      showToast('Mic aktif, tiup lilinnya ya! 🌬️');

      const detectBlow = () => {
        if (!micStream) return;
        analyser.getByteFrequencyData(data);
        // Focused low-frequency wind/rumble band (typical of breath hitting a mic capsule)
        let lowSum = 0;
        const lowStart = 1;
        const lowEnd = Math.min(10, data.length);
        for (let i = lowStart; i < lowEnd; i++) lowSum += data[i];
        const lowAvg = lowSum / (lowEnd - lowStart);

        const now = performance.now();
        if (now - startedAt < CALIBRATION_MS) {
          totalLow += lowAvg;
          samples += 1;
          baselineAvg = Math.max(60, totalLow / samples);
          micRaf = requestAnimationFrame(detectBlow);
          return;
        }

        // Slowly adapt baseline upward/downward when NOT blowing so music spikes won't self-trigger
        const isStrongSpike = lowAvg > Math.max(180, baselineAvg + 55);
        if (isStrongSpike) {
          blowFrames += 1;
        } else {
          blowFrames = Math.max(0, blowFrames - 1);
          baselineAvg = baselineAvg * 0.96 + lowAvg * 0.04;
        }

        if (blowFrames >= 10 && now > micCooldown) {
          const lit = candles.filter((c) => !c.classList.contains('out'));
          if (lit.length) {
            lit[0].classList.add('out');
            playSfx('blow');
            updateCakeState();
            blowFrames = 0;
            micCooldown = now + 450;
          }
        }
        micRaf = requestAnimationFrame(detectBlow);
      };
      detectBlow();
    } catch (_) {
      stopMicBlow(false);
      showToast('Izin mikrofon ditolak. Kamu tetap bisa klik lilin langsung! 🕯️');
    }
  });

  // --- Candlelight Mode ---
  const candlelightBtn = document.getElementById('candlelightBtn');
  candlelightBtn?.addEventListener('click', () => {
    const isDim = document.body.classList.toggle('candlelight');
    candlelightBtn.classList.toggle('active', isDim);
    candlelightBtn.setAttribute('aria-pressed', String(isDim));
    candlelightBtn.textContent = isDim ? 'Nyalakan Lampu 💡' : 'Redupkan Lampu 🌙';
    showToast(isDim ? 'Suasana lilin dinyalakan ✨🕯️' : 'Lampu dinyalakan kembali 💡');
  });

  // --- Interactive Envelope Letter ---
  const envelopeClosed = document.getElementById('envelopeClosed');
  const letterContent = document.getElementById('letterContent');
  document.getElementById('openLetterBtn')?.addEventListener('click', () => {
    envelopeClosed?.classList.add('hidden');
    letterContent?.classList.remove('hidden', 'is-open');
    void letterContent?.offsetWidth;
    letterContent?.classList.add('is-open');
    playSfx('envelope');
    burst(window.innerWidth / 2, window.innerHeight * 0.5, 65);
  });

  document.getElementById('foldLetterBtn')?.addEventListener('click', () => {
    letterContent?.classList.add('hidden');
    letterContent?.classList.remove('is-open');
    envelopeClosed?.classList.remove('hidden');
  });

  // --- Back to Top ---
  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // --- Touch Ripple on Buttons ---
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.primary, .secondary-pill, .icon-btn, .wax-seal, .fold-btn, .theme-option');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');
    ripple.className = 'btn-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 550);
  });

  // --- Pastel Tap Halo (Dual-Tone Rings + Stars + Rapid-Tap Combo) ---
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let haloColorIdx = 0;
    let tapComboCount = 0;
    let tapComboTimer = null;

    document.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, input, .memory, .modal-card, .theme-popover')) return;
      const palette = getThemeColors();
      const color1 = palette[haloColorIdx % palette.length];
      const color2 = palette[(haloColorIdx + 1) % palette.length];
      haloColorIdx += 1;

      tapComboCount += 1;
      clearTimeout(tapComboTimer);
      tapComboTimer = setTimeout(() => { tapComboCount = 0; }, 550);
      const isCombo = tapComboCount >= 3;
      if (isCombo) {
        tapComboCount = 0;
        burst(e.clientX, e.clientY, 26);
      }

      const halo = document.createElement('div');
      halo.className = isCombo ? 'tap-halo is-combo' : 'tap-halo';
      halo.style.left = `${e.clientX}px`;
      halo.style.top = `${e.clientY}px`;
      halo.style.setProperty('--halo-color', color1);
      halo.style.setProperty('--halo-color-2', color2);

      const core = document.createElement('span');
      core.className = 'halo-core';
      const outer = document.createElement('span');
      outer.className = 'halo-ring';
      const inner = document.createElement('span');
      inner.className = 'halo-ring inner';
      halo.append(core, outer, inner);

      const particleCount = isCombo ? 10 : 8;
      const baseAngle = Math.random() * 45;
      for (let i = 0; i < particleCount; i++) {
        const dot = document.createElement('span');
        const isStar = i % 2 === 0;
        dot.className = isStar ? 'halo-dot star' : 'halo-dot';
        dot.style.setProperty('--dot-angle', `${baseAngle + i * (360 / particleCount)}deg`);
        dot.style.setProperty('--dot-color', isStar ? color1 : color2);
        dot.style.setProperty('--dot-dist', `${-(isCombo ? 74 : 58) - Math.round(Math.random() * 14)}px`);
        dot.style.setProperty('--dot-dur', `${(isCombo ? 0.82 : 0.72) + Math.random() * 0.12}s`);
        halo.appendChild(dot);
      }

      document.body.appendChild(halo);
      setTimeout(() => halo.remove(), isCombo ? 960 : 840);
    });
  }

  // --- Cursor Sparkle Trail (Desktop) ---
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  if (!prefersReducedMotion && !isCoarsePointer) {
    const sparkleChars = ['✦', '✧', '♡', '✿', '⋆'];
    let lastSparkleTime = 0;

    document.addEventListener('mousemove', (e) => {
      const now = performance.now();
      if (now - lastSparkleTime < 55) return;
      lastSparkleTime = now;

      const palette = getThemeColors();
      const sp = document.createElement('span');
      sp.className = 'cursor-sparkle';
      sp.textContent = sparkleChars[Math.floor(Math.random() * sparkleChars.length)];
      sp.style.left = `${e.clientX}px`;
      sp.style.top = `${e.clientY}px`;
      sp.style.color = palette[Math.floor(Math.random() * palette.length)];
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 750);
    }, { passive: true });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (photoModal?.classList.contains('show')) {
        closePhotoModal();
        return;
      }
      if (themePopover?.classList.contains('open')) {
        themePopover.classList.remove('open');
        themePopover.setAttribute('aria-hidden', 'true');
        themeToggleBtn?.setAttribute('aria-expanded', 'false');
        themeToggleBtn?.focus({ preventScroll: true });
      }
      if (mobileNav?.classList.contains('open')) {
        mobileNav.classList.remove('open');
        menuToggle?.setAttribute('aria-expanded', 'false');
        menuToggle?.setAttribute('aria-label', 'Buka menu');
        mobileNav.setAttribute('aria-hidden', 'true');
        menuToggle?.focus({ preventScroll: true });
      }
    }
  });

  // --- Music Player ---
  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');
  const bgMusic = document.getElementById('bgMusic');
  let isPlaying = false;
  let userPausedMusic = true;

  bgMusic?.addEventListener('pause', () => {
    if (isPlaying && !userPausedMusic && !bgMusic.ended) {
      setTimeout(ensureBgMusicPlaying, 60);
      setTimeout(ensureBgMusicPlaying, 280);
    }
  });

  musicToggle?.addEventListener('click', () => {
    if (!bgMusic) {
      showToast('File musik tidak ditemukan.');
      return;
    }

    if (!isPlaying) {
      userPausedMusic = false;
      bgMusic.volume = 0.6;
      const playPromise = bgMusic.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            isPlaying = true;
            musicToggle.classList.add('playing');
            musicToggle.setAttribute('aria-label', 'Jeda musik ulang tahun');
            if (musicLabel) musicLabel.textContent = 'Music';
            showToast('Musik sedang diputar 🎵');
          })
          .catch(() => {
            isPlaying = false;
            userPausedMusic = true;
            musicToggle.classList.remove('playing');
            musicToggle.setAttribute('aria-label', 'Putar musik ulang tahun');
            showToast('Musik tidak dapat diputar di browser ini.');
          });
      } else {
        isPlaying = true;
        musicToggle.classList.add('playing');
        musicToggle.setAttribute('aria-label', 'Jeda musik ulang tahun');
      }
    } else {
      userPausedMusic = true;
      bgMusic.pause();
      isPlaying = false;
      musicToggle.classList.remove('playing');
      musicToggle.setAttribute('aria-label', 'Putar musik ulang tahun');
      if (musicLabel) musicLabel.textContent = 'Music';
      showToast('Musik dijeda 🔇');
    }
  });
})();
