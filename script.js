/* =====================================================================
   TRANSICIÓN 2026 — script.js
   Toda la personalización (fecha, textos, colores, imágenes, música,
   velocidad de animaciones) se lee desde config.json. No es necesario
   tocar este archivo para editar el contenido del evento.
   ===================================================================== */

(() => {
  'use strict';

  let CONFIG = null;

  /* ---------------------------------------------------------------- */
  /* 1. CARGA DE CONFIGURACIÓN                                        */
  /* ---------------------------------------------------------------- */
  async function loadConfig() {
    try {
      const res = await fetch('config.json', { cache: 'no-store' });
      CONFIG = await res.json();
    } catch (err) {
      console.warn('No se pudo cargar config.json, usando valores por defecto.', err);
      CONFIG = null;
    }
  }

  function applyColorsAndSpeeds() {
    if (!CONFIG) return;
    const root = document.documentElement.style;
    const c = CONFIG.colores || {};
    const a = CONFIG.animaciones || {};
    if (c.azulOscuro) root.setProperty('--azul-oscuro', c.azulOscuro);
    if (c.azulProfundo) root.setProperty('--azul-profundo', c.azulProfundo);
    if (c.dorado) root.setProperty('--dorado', c.dorado);
    if (c.doradoClaro) root.setProperty('--dorado-claro', c.doradoClaro);
    if (c.doradoOscuro) root.setProperty('--dorado-oscuro', c.doradoOscuro);
    if (c.blancoHueso) root.setProperty('--blanco-hueso', c.blancoHueso);
    if (c.textoClaro) root.setProperty('--texto-claro', c.textoClaro);
    if (c.sombra) root.setProperty('--sombra', c.sombra);
    if (c.brilloEscudo) root.setProperty('--brillo-escudo', c.brilloEscudo);

    if (a.velocidadGlobos) root.setProperty('--vel-globos', a.velocidadGlobos);
    if (a.velocidadCortinas) root.setProperty('--vel-cortinas', a.velocidadCortinas);
    if (a.velocidadParticulas) root.setProperty('--vel-particulas', a.velocidadParticulas);
    if (a.pulsoEscudo) root.setProperty('--vel-pulso', a.pulsoEscudo);
  }

  function applyImagesAndMeta() {
    if (!CONFIG) return;
    const img = CONFIG.imagenes || {};
    const bgImage = document.getElementById('bg-image');
    if (img.fondo && bgImage) bgImage.src = img.fondo;

    const favicon = document.querySelector('link[rel="icon"]');
    if (img.favicon && favicon) favicon.href = img.favicon;

    const ogImageTag = document.querySelector('meta[property="og:image"]');
    if (img.ogImage && ogImageTag) ogImageTag.setAttribute('content', img.ogImage);

    const seo = CONFIG.seo || {};
    if (seo.titulo) document.title = seo.titulo;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (seo.descripcion && metaDesc) metaDesc.setAttribute('content', seo.descripcion);

    const ogUrl = document.getElementById('og-url');
    if (ogUrl) ogUrl.setAttribute('content', window.location.href);
  }

  /* ---------------------------------------------------------------- */
  /* 2. CUENTA REGRESIVA                                               */
  /* ---------------------------------------------------------------- */
  function getTargetDate() {
    const fallbackIso = '2026-11-28T15:00:00-05:00';
    const configuredIso = CONFIG?.evento?.fechaObjetivoISO;
    const target = new Date(configuredIso || fallbackIso);

    if (Number.isNaN(target.getTime())) {
      console.warn('La fecha del evento no es válida; se usará la fecha predeterminada.');
      return new Date(fallbackIso);
    }

    return target;
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function startCountdown() {
    const target = getTargetDate();
    const elDays = document.getElementById('cd-days');
    const elHours = document.getElementById('cd-hours');
    const elMinutes = document.getElementById('cd-minutes');
    const elSeconds = document.getElementById('cd-seconds');
    const panel = document.getElementById('countdown-panel');
    const celebration = document.getElementById('celebration');
    const celebrationMsg = document.getElementById('celebration-message');

    let finished = false;
    let intervalId = null;

    function tick() {
      if (finished) return;
      const now = new Date();
      let diff = target.getTime() - now.getTime();

      if (diff <= 0) {
        elDays.textContent = '00';
        elHours.textContent = '00';
        elMinutes.textContent = '00';
        elSeconds.textContent = '00';
        finished = true;
        if (intervalId !== null) clearInterval(intervalId);
        panel.style.display = 'none';
        celebrationMsg.textContent = CONFIG?.evento?.mensajeCelebracion || '¡Llegó el gran día! 🎓✨';
        celebration.hidden = false;
        launchConfetti();
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      diff -= days * (1000 * 60 * 60 * 24);
      const hours = Math.floor(diff / (1000 * 60 * 60));
      diff -= hours * (1000 * 60 * 60);
      const minutes = Math.floor(diff / (1000 * 60));
      diff -= minutes * (1000 * 60);
      const seconds = Math.floor(diff / 1000);

      elDays.textContent = pad(days);
      elHours.textContent = pad(hours);
      elMinutes.textContent = pad(minutes);
      elSeconds.textContent = pad(seconds);
    }

    tick();
    if (!finished) intervalId = setInterval(tick, 1000);
  }

  /* Pequeña animación de confeti dorado al llegar a cero */
  function launchConfetti() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pieces = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height,
      r: 3 + Math.random() * 4,
      speed: 2 + Math.random() * 3,
      drift: (Math.random() - 0.5) * 2,
      color: Math.random() > 0.5 ? '#d4af6a' : '#f3d9a4',
      rot: Math.random() * Math.PI,
    }));
    let frame = 0;
    function draw() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawParticles(ctx, canvas); // conserva las partículas doradas de fondo
      pieces.forEach((p) => {
        p.y += p.speed;
        p.x += p.drift;
        p.rot += 0.02;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6);
        ctx.restore();
      });
      if (frame < 500) requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------------------------------------------------------------- */
  /* 3. PARTÍCULAS DORADAS FLOTANTES (canvas, aceleradas por GPU)      */
  /* ---------------------------------------------------------------- */
  let particles = [];
  function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const speed = CONFIG?.animaciones?.velocidadParticulas || 1;
    const count = window.innerWidth < 600 ? 26 : 46;
    particles = Array.from({ length: count }, () => spawnParticle(canvas, speed));

    const ctx = canvas.getContext('2d');
    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawParticles(ctx, canvas);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function spawnParticle(canvas, speed) {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.6 + Math.random() * 1.8,
      vy: -(0.15 + Math.random() * 0.3) * speed,
      vx: (Math.random() - 0.5) * 0.15 * speed,
      alpha: 0.15 + Math.random() * 0.4,
      twinkle: Math.random() * Math.PI * 2,
    };
  }

  function drawParticles(ctx, canvas) {
    particles.forEach((p) => {
      p.y += p.vy;
      p.x += p.vx;
      p.twinkle += 0.03;
      if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
      const a = p.alpha * (0.6 + 0.4 * Math.sin(p.twinkle));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212, 175, 106, ${a.toFixed(2)})`;
      ctx.fill();
    });
  }

  /* ---------------------------------------------------------------- */
  /* 4. NOMBRES DE LOS ESTUDIANTES FLOTANDO DESDE EL LIBRO              */
  /* ---------------------------------------------------------------- */
  function setupFloatingNames() {
    const layer = document.getElementById('names-layer');
    const conf = CONFIG?.estudiantes;
    if (!layer || !conf || conf.activo === false) return;

    const nombres = (conf.nombres || []).filter(Boolean);
    if (nombres.length === 0) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const speed = CONFIG?.animaciones?.velocidadNombres || 1;
    const intervalMs = (conf.intervaloSegundos || 3.5) * 1000 / speed;

    let i = 0;
    // Baraja el orden una vez para que no salgan siempre en la misma secuencia
    const orden = [...nombres].sort(() => Math.random() - 0.5);

    function spawnName() {
      const nombre = orden[i % orden.length];
      i++;

      const span = document.createElement('span');
      span.className = 'floating-name';
      span.textContent = nombre;

      const duration = (7 + Math.random() * 2.5) / speed; // 7-9.5s, ajustable
      const driftStart = (Math.random() - 0.5) * 40; // leve vaivén horizontal, en px
      const driftEnd = driftStart + (Math.random() - 0.5) * 60;
      const leftOffset = (Math.random() - 0.5) * 50; // distintos puntos de salida sobre el libro

      span.style.left = `calc(50% + ${leftOffset}px)`;
      span.style.setProperty('--drift-start', `${driftStart}px`);
      span.style.setProperty('--drift-end', `${driftEnd}px`);
      span.style.animationDuration = `${duration}s`;

      span.addEventListener('animationend', () => span.remove());
      layer.appendChild(span);
    }

    spawnName();
    setInterval(spawnName, intervalMs);
  }

  /* ---------------------------------------------------------------- */
  /* 5. GALERÍA POR ETAPAS (párvulo, prejardín, jardín, transición)    */
  /* ---------------------------------------------------------------- */
  function setupGallery() {
    const conf = CONFIG?.galeria;
    const section = document.getElementById('gallery-section');
    if (!section) return;

    const etapas = (conf?.etapas || []).filter((e) => e && e.id && e.titulo);
    if (!conf || conf.activa === false || etapas.length === 0) {
      section.hidden = true;
      return;
    }

    const titleEl = document.getElementById('gallery-title');
    const tabsEl = document.getElementById('gallery-tabs');
    const gridEl = document.getElementById('gallery-grid');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.getElementById('lightbox-close');
    let lightboxTrigger = null;

    // Elementos del carrusel
    const carouselEl = document.getElementById('gallery-carousel');
    const trackEl = document.getElementById('carousel-track');
    const dotsEl = document.getElementById('carousel-dots');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const autoplayBtn = document.getElementById('carousel-autoplay');
    const btnModeCarousel = document.getElementById('btn-mode-carousel');
    const btnModeGrid = document.getElementById('btn-mode-grid');

    if (conf.titulo) titleEl.textContent = conf.titulo;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;
    let activeId = etapas[0].id;
    let viewMode = 'carousel'; // 'carousel' | 'grid'
    let slideIndex = 0;
    let autoplayTimer = null;
    let autoplayOn = !reducedMotion;

    function updateAutoplayControl() {
      autoplayBtn.textContent = autoplayOn ? '⏸' : '▶';
      autoplayBtn.setAttribute(
        'aria-label',
        autoplayOn ? 'Pausar reproducción automática' : 'Iniciar reproducción automática'
      );
    }

    updateAutoplayControl();

    /* ---------- Pestañas de etapa (párvulo, prejardín...) ---------- */
    function renderTabs() {
      tabsEl.innerHTML = '';
      etapas.forEach((etapa, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = `gallery-tab-${etapa.id}`;
        btn.className = 'gallery-tab' + (etapa.id === activeId ? ' gallery-tab--active' : '');
        btn.textContent = etapa.titulo;
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', etapa.id === activeId ? 'true' : 'false');
        btn.setAttribute('aria-controls', viewMode === 'carousel' ? 'gallery-carousel' : 'gallery-grid');
        btn.tabIndex = etapa.id === activeId ? 0 : -1;
        btn.addEventListener('click', () => {
          if (activeId === etapa.id) return;
          activeId = etapa.id;
          slideIndex = 0;
          renderTabs();
          renderCurrentView();
        });
        btn.addEventListener('keydown', (event) => {
          let nextIndex = null;
          if (event.key === 'ArrowRight') nextIndex = (index + 1) % etapas.length;
          if (event.key === 'ArrowLeft') nextIndex = (index - 1 + etapas.length) % etapas.length;
          if (event.key === 'Home') nextIndex = 0;
          if (event.key === 'End') nextIndex = etapas.length - 1;
          if (nextIndex === null) return;

          event.preventDefault();
          event.stopPropagation();
          activeId = etapas[nextIndex].id;
          slideIndex = 0;
          renderTabs();
          renderCurrentView();
          tabsEl.querySelector('[aria-selected="true"]')?.focus();
        });
        tabsEl.appendChild(btn);
      });
    }

    function currentFotos() {
      const etapa = etapas.find((e) => e.id === activeId);
      return { etapa, fotos: (etapa?.fotos || []).filter(Boolean) };
    }

    /* ---------- Carrusel ---------- */
    function renderCarousel() {
      const { etapa, fotos } = currentFotos();
      trackEl.innerHTML = '';
      dotsEl.innerHTML = '';
      stopAutoplay();

      if (fotos.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'gallery-empty';
        empty.textContent = `Pronto verás aquí las fotos de ${etapa?.titulo || 'esta etapa'}.`;
        trackEl.appendChild(empty);
        prevBtn.hidden = nextBtn.hidden = autoplayBtn.hidden = true;
        return;
      }

      prevBtn.hidden = nextBtn.hidden = fotos.length <= 1;
      autoplayBtn.hidden = fotos.length <= 1;

      fotos.forEach((src, idx) => {
        const slide = document.createElement('div');
        slide.className = 'carousel-slide' + (idx === 0 ? ' is-active' : '');
        const img = document.createElement('img');
        img.src = src;
        img.alt = `${etapa.titulo} — foto ${idx + 1}`;
        img.loading = idx === 0 ? 'eager' : 'lazy';
        img.tabIndex = idx === 0 ? 0 : -1;
        img.setAttribute('role', 'button');
        img.setAttribute('aria-label', `Ampliar ${img.alt}`);
        img.addEventListener('click', () => openLightbox(src, img.alt));
        img.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openLightbox(src, img.alt);
          }
        });
        slide.appendChild(img);
        trackEl.appendChild(slide);

        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot' + (idx === 0 ? ' carousel-dot--active' : '');
        dot.setAttribute('aria-label', `Ir a foto ${idx + 1}`);
        dot.addEventListener('click', () => goToSlide(idx));
        dotsEl.appendChild(dot);
      });

      slideIndex = 0;
      updateDots();
      if (fotos.length > 1 && autoplayOn) startAutoplay();
    }

    function updateDots() {
      dotsEl.querySelectorAll('.carousel-dot').forEach((d, i) => {
        d.classList.toggle('carousel-dot--active', i === slideIndex);
      });
    }

    function launchFlyingPhoto(imgEl) {
      if (!imgEl || reducedMotion) return;
      const rect = imgEl.getBoundingClientRect();
      const clone = document.createElement('img');
      clone.src = imgEl.currentSrc || imgEl.src;
      clone.alt = '';
      clone.className = 'gallery-flying-photo';
      clone.style.left = `${rect.left}px`;
      clone.style.top = `${rect.top}px`;
      clone.style.width = `${rect.width}px`;
      clone.style.height = `${rect.height}px`;
      document.body.appendChild(clone);
      // fuerza reflow para que la transición se dispare al agregar la clase
      void clone.offsetHeight;
      requestAnimationFrame(() => clone.classList.add('is-flying'));
      const cleanup = () => clone.remove();
      clone.addEventListener('transitionend', cleanup, { once: true });
      setTimeout(cleanup, 1700); // respaldo por si transitionend no dispara
    }

    function goToSlide(idx) {
      const { fotos } = currentFotos();
      if (fotos.length === 0) return;
      const newIndex = (idx + fotos.length) % fotos.length;
      if (newIndex === slideIndex) return;

      const slides = trackEl.querySelectorAll('.carousel-slide');
      const oldSlide = slides[slideIndex];
      const newSlide = slides[newIndex];

      const oldImg = oldSlide?.querySelector('img');
      const newImg = newSlide?.querySelector('img');
      const moveFocus = oldImg === document.activeElement;

      if (oldSlide) {
        launchFlyingPhoto(oldImg);
        // Oculta la foto original al instante (sin transición): la copia
        // que vuela por la pantalla toma el relevo visualmente.
        oldSlide.style.transition = 'none';
        oldSlide.classList.remove('is-active');
        if (oldImg) oldImg.tabIndex = -1;
        requestAnimationFrame(() => { oldSlide.style.transition = ''; });
      }
      if (newSlide) {
        newSlide.classList.add('is-active');
        if (newImg) newImg.tabIndex = 0;
      }

      slideIndex = newIndex;
      updateDots();
      if (moveFocus && newImg) newImg.focus();
    }
    function nextSlide() { goToSlide(slideIndex + 1); }
    function prevSlide() { goToSlide(slideIndex - 1); }

    function startAutoplay() {
      stopAutoplay();
      autoplayTimer = setInterval(nextSlide, 4500);
    }
    function stopAutoplay() {
      if (autoplayTimer) clearInterval(autoplayTimer);
      autoplayTimer = null;
    }

    function handleMotionPreferenceChange(event) {
      reducedMotion = event.matches;
      if (!reducedMotion) return;

      // Si la preferencia cambia con la página abierta, detener el movimiento
      // inmediatamente. No se reactiva solo al desactivar la preferencia:
      // esa decisión queda en manos de la persona usuaria.
      autoplayOn = false;
      stopAutoplay();
      updateAutoplayControl();
    }

    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', handleMotionPreferenceChange);
    } else {
      reducedMotionQuery.addListener(handleMotionPreferenceChange);
    }

    prevBtn.addEventListener('click', () => { prevSlide(); if (autoplayOn) startAutoplay(); });
    nextBtn.addEventListener('click', () => { nextSlide(); if (autoplayOn) startAutoplay(); });
    autoplayBtn.addEventListener('click', () => {
      autoplayOn = !autoplayOn;
      updateAutoplayControl();
      if (autoplayOn) startAutoplay(); else stopAutoplay();
    });

    // Deslizar con el dedo (swipe) en móviles
    let touchStartX = 0, touchDeltaX = 0, touching = false;
    const wrapEl = document.getElementById('carousel-track-wrap');
    wrapEl.addEventListener('touchstart', (e) => {
      touching = true;
      touchStartX = e.touches[0].clientX;
      touchDeltaX = 0;
      stopAutoplay();
    }, { passive: true });
    wrapEl.addEventListener('touchmove', (e) => {
      if (!touching) return;
      touchDeltaX = e.touches[0].clientX - touchStartX;
    }, { passive: true });
    wrapEl.addEventListener('touchend', () => {
      if (!touching) return;
      touching = false;
      if (Math.abs(touchDeltaX) > 40) {
        if (touchDeltaX < 0) nextSlide(); else prevSlide();
      }
      if (autoplayOn) startAutoplay();
    });

    // Flechas del teclado cuando el carrusel está visible
    document.addEventListener('keydown', (e) => {
      if (viewMode !== 'carousel' || carouselEl.hidden) return;
      if (!lightbox.hidden) return;
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    });

    /* ---------- Cuadrícula (modo alternativo) ---------- */
    function renderGrid() {
      gridEl.innerHTML = '';
      const { etapa, fotos } = currentFotos();

      if (fotos.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'gallery-empty';
        empty.textContent = `Pronto verás aquí las fotos de ${etapa?.titulo || 'esta etapa'}.`;
        gridEl.appendChild(empty);
        return;
      }

      fotos.forEach((src, idx) => {
        const img = document.createElement('img');
        img.className = 'gallery-photo';
        img.src = src;
        img.alt = `${etapa.titulo} — foto ${idx + 1}`;
        img.loading = 'lazy';
        img.tabIndex = 0;
        img.setAttribute('role', 'button');
        img.setAttribute('aria-label', `Ampliar ${img.alt}`);
        img.style.transitionDelay = `${Math.min(idx, 14) * 0.05}s`;
        img.addEventListener('click', () => openLightbox(src, img.alt));
        img.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openLightbox(src, img.alt);
          }
        });
        gridEl.appendChild(img);
      });

      if (section.classList.contains('is-visible')) {
        requestAnimationFrame(() => {
          gridEl.querySelectorAll('.gallery-photo').forEach((el) => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
          });
        });
      }
    }

    /* ---------- Alternar entre carrusel y cuadrícula ---------- */
    function renderCurrentView() {
      btnModeCarousel.setAttribute('aria-pressed', String(viewMode === 'carousel'));
      btnModeGrid.setAttribute('aria-pressed', String(viewMode === 'grid'));
      tabsEl.querySelectorAll('[role="tab"]').forEach((tab) => {
        tab.setAttribute('aria-controls', viewMode === 'carousel' ? 'gallery-carousel' : 'gallery-grid');
      });
      if (viewMode === 'carousel') {
        carouselEl.hidden = false;
        gridEl.hidden = true;
        renderCarousel();
      } else {
        carouselEl.hidden = true;
        gridEl.hidden = false;
        stopAutoplay();
        renderGrid();
      }
    }

    btnModeCarousel.addEventListener('click', () => {
      if (viewMode === 'carousel') return;
      viewMode = 'carousel';
      btnModeCarousel.classList.add('viewmode-btn--active');
      btnModeGrid.classList.remove('viewmode-btn--active');
      renderCurrentView();
    });
    btnModeGrid.addEventListener('click', () => {
      if (viewMode === 'grid') return;
      viewMode = 'grid';
      btnModeGrid.classList.add('viewmode-btn--active');
      btnModeCarousel.classList.remove('viewmode-btn--active');
      renderCurrentView();
    });

    /* ---------- Lightbox (zoom de una foto) ---------- */
    function openLightbox(src, alt) {
      lightboxTrigger = document.activeElement;
      lightboxImg.src = src;
      lightboxImg.alt = alt;
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      lightboxClose.focus();
      if (viewMode === 'carousel') stopAutoplay();
    }
    function closeLightbox() {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      lightboxImg.removeAttribute('src');
      document.body.style.overflow = '';
      if (lightboxTrigger instanceof HTMLElement) lightboxTrigger.focus();
      lightboxTrigger = null;
      if (viewMode === 'carousel' && autoplayOn) startAutoplay();
    }

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') {
        closeLightbox();
        return;
      }
      if (e.key === 'Tab') {
        // El visor solo contiene un control interactivo: mantener el foco
        // en Cerrar evita acceder a elementos ocultos detrás del diálogo.
        e.preventDefault();
        lightboxClose.focus();
      }
    });

    renderTabs();
    renderCurrentView();

    // Revelado animado la primera vez que la sección entra en pantalla al hacer scroll
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          section.classList.add('is-visible');
          observer.disconnect();
        }
      });
    }, { threshold: 0.15 });
    observer.observe(section);
  }

  /* ---------------------------------------------------------------- */
  /* 5.5 VIDEOS: MOMENTOS EN MOVIMIENTO                                 */
  /* ---------------------------------------------------------------- */
  function setupVideos() {
    const conf = CONFIG?.videos;
    const section = document.getElementById('videos-section');
    if (!conf || !conf.activa || !section) {
      if (section) section.hidden = true;
      return;
    }

    const titleEl = document.getElementById('videos-title');
    const subtitleEl = document.getElementById('videos-subtitle');
    const gridEl = document.getElementById('videos-grid');
    if (conf.titulo) titleEl.textContent = conf.titulo;
    if (conf.subtitulo) subtitleEl.textContent = conf.subtitulo;

    const archivos = (conf.archivos || []).filter((v) => v && v.src);
    if (archivos.length === 0) {
      gridEl.innerHTML = '<p class="videos-empty">Los videos se agregarán pronto ✨</p>';
      return;
    }

    let currentlyPlaying = null;

    archivos.forEach((item, i) => {
      const card = document.createElement('div');
      card.className = 'video-card';

      const inner = document.createElement('div');
      inner.className = 'video-card-inner';

      const glow = document.createElement('div');
      glow.className = 'video-glow';
      glow.setAttribute('aria-hidden', 'true');

      const video = document.createElement('video');
      video.className = 'video-el';
      video.src = item.src;
      video.preload = 'metadata';
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.muted = false;
      video.controlsList = 'nodownload';

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'video-play-btn';
      playBtn.setAttribute('aria-label', 'Reproducir video');
      playBtn.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';

      function startPlayback() {
        // Pausa cualquier otro video que esté sonando, para que solo uno suene a la vez
        if (currentlyPlaying && currentlyPlaying !== video) {
          currentlyPlaying.pause();
        }
        video.controls = true;
        inner.classList.add('is-playing');
        playBtn.hidden = true;
        video.play().catch(() => {});
        currentlyPlaying = video;
      }

      playBtn.addEventListener('click', startPlayback);
      video.addEventListener('play', () => {
        inner.classList.add('is-playing');
        playBtn.hidden = true;
        currentlyPlaying = video;
      });
      video.addEventListener('pause', () => {
        // Si lo pausan (no al terminar), mantenemos los controles nativos visibles
      });
      video.addEventListener('ended', () => {
        inner.classList.remove('is-playing');
        video.controls = false;
        playBtn.hidden = false;
      });

      inner.appendChild(video);
      inner.appendChild(glow);
      inner.appendChild(playBtn);
      card.appendChild(inner);

      if (item.titulo) {
        const caption = document.createElement('p');
        caption.className = 'video-caption';
        caption.textContent = item.titulo;
        card.appendChild(caption);
      }

      gridEl.appendChild(card);

      // Revelado escalonado al entrar en pantalla (cada video con su propio delay)
      const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setTimeout(() => card.classList.add('is-revealed'), i * 90);
            cardObserver.disconnect();
          }
        });
      }, { threshold: 0.2 });
      cardObserver.observe(card);
    });

    // Revelado del título/subtítulo de la sección
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          section.classList.add('is-visible');
          sectionObserver.disconnect();
        }
      });
    }, { threshold: 0.1 });
    sectionObserver.observe(section);
  }

  /* ---------------------------------------------------------------- */
  /* 6. REPRODUCTOR DE MÚSICA                                          */
  /* ---------------------------------------------------------------- */
  function setupMusic() {
    const audio = document.getElementById('bg-audio');
    const toggleBtn = document.getElementById('music-toggle');
    const iconPlay = document.getElementById('icon-play');
    const iconPause = document.getElementById('icon-pause');
    const volumeSlider = document.getElementById('volume-slider');
    const loopBtn = document.getElementById('loop-toggle');
    const tapHint = document.getElementById('tap-hint');

    const musicConf = CONFIG?.musica || {};
    if (musicConf.archivo) audio.querySelector('source').src = musicConf.archivo;
    audio.load();
    audio.volume = musicConf.volumenInicial ?? 0.5;
    audio.loop = musicConf.repetir !== false;
    volumeSlider.value = audio.volume;

    function updateIcons() {
      const playing = !audio.paused;
      iconPlay.hidden = playing;
      iconPause.hidden = !playing;
      toggleBtn.setAttribute('aria-label', playing ? 'Pausar música' : 'Reproducir música');
    }

    function playAudio() {
      audio.play().then(updateIcons).catch(() => { /* el navegador bloqueó el autoplay */ });
    }

    // Evita mezclar dos fuentes de audio: al iniciar un video se pausa la
    // música ambiental, y al reanudar la música se detienen los videos.
    document.addEventListener('play', (event) => {
      if (event.target instanceof HTMLVideoElement && !audio.paused) {
        audio.pause();
      }
    }, true);
    audio.addEventListener('play', () => {
      document.querySelectorAll('video').forEach((video) => {
        if (!video.paused) video.pause();
      });
      updateIcons();
    });
    audio.addEventListener('pause', updateIcons);

    toggleBtn.addEventListener('click', () => {
      if (audio.paused) playAudio(); else audio.pause();
      updateIcons();
      tapHint.hidden = true;
    });

    volumeSlider.addEventListener('input', (e) => {
      audio.volume = parseFloat(e.target.value);
    });

    loopBtn.addEventListener('click', () => {
      audio.loop = !audio.loop;
      loopBtn.classList.toggle('ctrl-btn--active', audio.loop);
    });

    // Cumplimiento de políticas de autoplay: iniciar solo tras interacción
    if (musicConf.autoplayTrasInteraccion !== false) {
      const startOnce = () => {
        playAudio();
        tapHint.hidden = true;
        document.removeEventListener('click', startOnce);
        document.removeEventListener('touchstart', startOnce);
      };
      tapHint.addEventListener('click', startOnce);
      document.addEventListener('click', startOnce, { once: true });
      document.addEventListener('touchstart', startOnce, { once: true, passive: true });
    } else {
      tapHint.hidden = true;
    }
  }

  /* ---------------------------------------------------------------- */
  /* 7. COMPARTIR                                                       */
  /* ---------------------------------------------------------------- */
  function setupShare() {
    const shareToggle = document.getElementById('share-toggle');
    const shareMenu = document.getElementById('share-menu');
    const share = CONFIG?.compartir || {};
    const url = share.url || window.location.href;
    const titulo = share.titulo || document.title;
    const texto = encodeURIComponent(`${titulo} - ${share.descripcion || ''}`);
    const encodedUrl = encodeURIComponent(url);
    const qrModal = document.getElementById('qr-modal');
    const qrClose = document.getElementById('qr-close');
    const qrTrigger = document.getElementById('share-qr');
    let previousBodyOverflow = '';

    document.getElementById('share-whatsapp').href = `https://wa.me/?text=${texto}%20${encodedUrl}`;
    document.getElementById('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    document.getElementById('share-instagram').href = `https://www.instagram.com/`;
    document.getElementById('share-telegram').href = `https://t.me/share/url?url=${encodedUrl}&text=${texto}`;
    document.getElementById('share-x').href = `https://twitter.com/intent/tweet?text=${texto}&url=${encodedUrl}`;
    document.getElementById('share-email').href = `mailto:?subject=${encodeURIComponent(titulo)}&body=${texto}%20${encodedUrl}`;

    function setShareMenuOpen(open, { focusMenu = false, restoreFocus = false } = {}) {
      shareMenu.hidden = !open;
      shareToggle.setAttribute('aria-expanded', String(open));

      if (focusMenu) shareMenu.querySelector('a, button')?.focus();
      if (restoreFocus) shareToggle.focus();
    }

    shareToggle.addEventListener('click', () => {
      const open = shareMenu.hidden;
      setShareMenuOpen(open, { focusMenu: open });
    });
    document.addEventListener('click', (e) => {
      if (!shareMenu.hidden && !e.target.closest('.share-panel')) setShareMenuOpen(false);
    });
    shareMenu.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setShareMenuOpen(false, { restoreFocus: true });
    });

    document.getElementById('share-copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(url);
        flashButton(document.getElementById('share-copy'), 'Enlace copiado ✓');
      } catch {
        flashButton(document.getElementById('share-copy'), 'No se pudo copiar');
      }
    });

    qrTrigger.addEventListener('click', () => {
      previousBodyOverflow = document.body.style.overflow;
      openQrModal(url);
      document.body.style.overflow = 'hidden';
      qrClose.focus();
    });

    function closeQrModal() {
      if (qrModal.hidden) return;
      qrModal.hidden = true;
      document.body.style.overflow = previousBodyOverflow;
      qrTrigger.focus();
    }

    qrClose.addEventListener('click', closeQrModal);
    qrModal.addEventListener('click', (event) => {
      if (event.target === qrModal) closeQrModal();
    });
    qrModal.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeQrModal();
        return;
      }
      if (event.key === 'Tab') {
        // El diálogo solo contiene un control interactivo: mantener el foco
        // en Cerrar impide navegar hacia elementos ocultos detrás del modal.
        event.preventDefault();
        qrClose.focus();
      }
    });

    // Web Share API nativa en móviles, si está disponible, mediante el mismo botón principal
    if (navigator.share) {
      shareToggle.addEventListener('dblclick', () => {
        navigator.share({ title: titulo, text: share.descripcion, url }).catch(() => {});
      });
    }
  }

  function flashButton(btn, text) {
    const original = btn.textContent;
    btn.textContent = text;
    setTimeout(() => { btn.textContent = original; }, 1800);
  }

  function openQrModal(url) {
    const modal = document.getElementById('qr-modal');
    const qrContainer = document.getElementById('qr-code');
    qrContainer.innerHTML = '';
    modal.hidden = false;

    const render = () => {
      // eslint-disable-next-line no-undef
      new QRCode(qrContainer, { text: url, width: 200, height: 200, colorDark: '#0a1128', colorLight: '#f7f3ea' });
    };

    if (window.QRCode) {
      render();
    } else {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
      script.onload = render;
      document.body.appendChild(script);
    }
  }

  /* ---------------------------------------------------------------- */
  /* 8. INSTALACIÓN COMO APP (PWA)                                      */
  /* ---------------------------------------------------------------- */
  function setupInstall() {
    const installBtn = document.getElementById('install-btn');
    let deferredPrompt = null;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      installBtn.hidden = false;
    });

    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      installBtn.hidden = true;
    });

    window.addEventListener('appinstalled', () => { installBtn.hidden = true; });
  }

  /* ---------------------------------------------------------------- */
  /* 9. TEXTOS DINÁMICOS DESDE CONFIG (título/lema si se editan)       */
  /* ---------------------------------------------------------------- */
  function applyTextContent() {
    if (!CONFIG?.evento) return;
    // Los textos visibles viven dentro de la imagen de diseño; si en el futuro
    // se reemplaza el fondo por una versión sin texto, este bloque permite
    // inyectar los textos reales del evento como capas HTML editables.
    document.title = CONFIG.seo?.titulo || document.title;
  }

  /* ---------------------------------------------------------------- */
  /* INIT                                                               */
  /* ---------------------------------------------------------------- */
  async function init() {
    await loadConfig();
    applyColorsAndSpeeds();
    applyImagesAndMeta();
    applyTextContent();
    initParticles();
    setupFloatingNames();
    setupGallery();
    setupVideos();
    startCountdown();
    setupMusic();
    setupShare();
    setupInstall();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
