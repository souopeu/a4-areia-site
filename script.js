document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* =========================================================
     1. Menu Mobile
     ========================================================= */
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('.site-nav');

  if (navToggle && siteNav) {
    const closeMenu = () => {
      siteNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  /* =========================================================
     2. Indicador Deslizante da Navegação (estilo Leon Vasari)
     ========================================================= */
  const navIndicator = document.querySelector('.nav-indicator');
  const navLinks = Array.from(document.querySelectorAll('.site-nav ul a[data-section]'));

  const moveNavIndicator = (activeLink) => {
    if (!navIndicator || !activeLink || window.innerWidth <= 860) return;
    navLinks.forEach((l) => l.classList.toggle('is-current', l === activeLink));
    navIndicator.style.width = `${activeLink.offsetWidth}px`;
    navIndicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
    navIndicator.style.opacity = '1';
  };

  if (navLinks.length && 'IntersectionObserver' in window) {
    const sectionMap = new Map(
      navLinks.map((link) => [link.getAttribute('data-section'), link])
    );

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const link = sectionMap.get(entry.target.id);
            if (link) moveNavIndicator(link);
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0 }
    );

    sectionMap.forEach((_, id) => {
      const el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });

    window.addEventListener('resize', () => {
      const current = navLinks.find((l) => l.classList.contains('is-current'));
      if (current) moveNavIndicator(current);
    });
  }

  /* =========================================================
     3. Intro Coreografada do Hero em WAAPI (estilo Aero Drift)
     ========================================================= */
  const hero = document.getElementById('inicio');
  const heroLogo = document.getElementById('hero-logo-float');
  const heroShadow = document.getElementById('hero-logo-shadow');
  let heroFloatReady = false;

  const runHeroIntro = () => {
    if (!hero) return;
    hero.classList.remove('pre-intro');

    if (prefersReducedMotion || typeof Element.prototype.animate !== 'function') {
      heroFloatReady = true;
      return;
    }

    const maskInners = hero.querySelectorAll('.mask-inner');
    maskInners.forEach((el, idx) => {
      el.animate(
        [{ transform: 'translateY(108%)' }, { transform: 'translateY(0)' }],
        {
          duration: 880,
          delay: 90 + idx * 100,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'backwards',
        }
      );
    });

    const staggers = hero.querySelectorAll('.hero-stagger');
    staggers.forEach((el, idx) => {
      el.animate(
        [
          { opacity: 0, transform: 'translateY(16px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        {
          duration: 720,
          delay: 260 + idx * 85,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards',
        }
      );
    });

    if (heroLogo) {
      const anim = heroLogo.animate(
        [
          { opacity: 0, transform: 'translateY(-12%) scale(0.94) rotate(-3.5deg)' },
          { opacity: 1, offset: 0.38 },
          { opacity: 1, transform: 'translateY(1.2%) scale(1.006) rotate(0.4deg)', offset: 0.74 },
          { opacity: 1, transform: 'translateY(0) scale(1) rotate(0deg)' },
        ],
        {
          duration: 1250,
          delay: 240,
          easing: 'cubic-bezier(0.33, 1, 0.68, 1)',
          fill: 'backwards',
        }
      );
      anim.finished.then(() => {
        heroFloatReady = true;
      }).catch(() => {
        heroFloatReady = true;
      });
    } else {
      heroFloatReady = true;
    }

    if (heroShadow) {
      heroShadow.animate(
        [
          { opacity: 0, transform: 'scale(0.55, 0.65)' },
          { opacity: 1, transform: 'scale(1, 1)' },
        ],
        {
          duration: 1100,
          delay: 360,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards',
        }
      );
    }
  };

  if (document.fonts && document.fonts.ready) {
    let started = false;
    const kick = () => {
      if (started) return;
      started = true;
      runHeroIntro();
    };
    document.fonts.ready.then(kick);
    setTimeout(kick, 600);
  } else {
    runHeroIntro();
  }

  /* =========================================================
     4. Loop Único rAF: Flutuação + Paralaxe Exponencial + Tilt 3D
     ========================================================= */
  if (!prefersReducedMotion) {
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;
    let lastTime = performance.now();

    if (supportsHover && hero) {
      hero.addEventListener('pointermove', (event) => {
        const rect = hero.getBoundingClientRect();
        targetMx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        targetMy = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      });
      hero.addEventListener('pointerleave', () => {
        targetMx = 0;
        targetMy = 0;
      });
    }

    const tiltStates = [];
    if (supportsHover) {
      const tiltEls = document.querySelectorAll(
        '.puzzle-tile, .tea-real-photo, .support-card, .editorial-card'
      );
      tiltEls.forEach((el) => {
        el.classList.add('tilt-3d');
        const state = {
          el,
          tx: 0,
          ty: 0,
          cx: 0,
          cy: 0,
          max: el.classList.contains('puzzle-tile') ? 11 : 5.5,
        };
        tiltStates.push(state);

        el.addEventListener('pointermove', (event) => {
          const rect = el.getBoundingClientRect();
          const nx = (event.clientX - rect.left) / rect.width - 0.5;
          const ny = (event.clientY - rect.top) / rect.height - 0.5;
          state.tx = -ny * state.max;
          state.ty = nx * state.max;
        });

        el.addEventListener('pointerleave', () => {
          state.tx = 0;
          state.ty = 0;
        });
      });
    }

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const heroEase = 1 - Math.exp(-7 * dt);
      mx += (targetMx - mx) * heroEase;
      my += (targetMy - my) * heroEase;

      if (heroFloatReady && heroLogo) {
        const bob = Math.sin((now / 1000) * ((Math.PI * 2) / 4.4));
        const shiftX = mx * 10;
        const shiftY = bob * -7 + my * 4;
        const rotY = mx * 7.5;
        const rotX = -my * 4.5;
        heroLogo.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;

        if (heroShadow) {
          const sScale = 1 + bob * 0.06;
          heroShadow.style.transform = `scale(${sScale.toFixed(3)}, 1)`;
        }
      }

      const tiltEase = 1 - Math.exp(-12 * dt);
      for (let i = 0; i < tiltStates.length; i += 1) {
        const st = tiltStates[i];
        if (Math.abs(st.tx - st.cx) > 0.01 || Math.abs(st.ty - st.cy) > 0.01) {
          st.cx += (st.tx - st.cx) * tiltEase;
          st.cy += (st.ty - st.cy) * tiltEase;
          st.el.style.setProperty('--rx', `${st.cx.toFixed(2)}deg`);
          st.el.style.setProperty('--ry', `${st.cy.toFixed(2)}deg`);
        }
      }

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  /* =========================================================
     5. Scroll Reveal (IntersectionObserver)
     ========================================================= */
  const revealElements = document.querySelectorAll('[data-reveal]');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    revealElements.forEach((el) => revealObs.observe(el));
  }

  /* =========================================================
     6. Seção TEA: Re-tematização @property + Masked Title Swap + Direção
     ========================================================= */
  const teaThemes = {
    comunicacao: {
      title: 'Comunicação e Interação Social',
      bg: '#f2f5fb',
      glow: '#cfe0ff',
      accent: '#062b8c',
      soft: '#eef4ff',
      border: '#cbd9f2',
      shadow: '#062b8c',
    },
    sensorial: {
      title: 'Sensibilidade e Processamento Sensorial',
      bg: '#f0f8fd',
      glow: '#bae6fd',
      accent: '#0284c7',
      soft: '#e8f5fe',
      border: '#bae0f7',
      shadow: '#0284c7',
    },
    interesses: {
      title: 'Interesses Específicos e Hiperfoco',
      bg: '#fdfbf1',
      glow: '#fef08a',
      accent: '#b45309',
      soft: '#fef9e3',
      border: '#f3e19c',
      shadow: '#b45309',
    },
    rotina: {
      title: 'Rotina, Organização e Previsibilidade',
      bg: '#fdf4f4',
      glow: '#fecaca',
      accent: '#dc2626',
      soft: '#fef0f0',
      border: '#f5cbcb',
      shadow: '#dc2626',
    },
  };

  const dimOrder = ['comunicacao', 'sensorial', 'interesses', 'rotina'];
  const puzzleTiles = Array.from(document.querySelectorAll('.puzzle-tile'));
  const dimPanels = Array.from(document.querySelectorAll('.dim-panel'));
  const titleMask = document.getElementById('readout-title-mask');
  const teaCounter = document.getElementById('tea-counter');
  const teaPrev = document.getElementById('tea-prev');
  const teaNext = document.getElementById('tea-next');
  let currentDimIdx = 0;

  const applyTeaTheme = (key, instant) => {
    const theme = teaThemes[key];
    if (!theme) return;
    if (instant) document.documentElement.classList.add('notr');
    document.documentElement.style.setProperty('--tea-bg', theme.bg);
    document.documentElement.style.setProperty('--tea-glow', theme.glow);
    document.documentElement.style.setProperty('--tea-accent', theme.accent);
    document.documentElement.style.setProperty('--tea-soft', theme.soft);
    document.documentElement.style.setProperty('--tea-border', theme.border);
    document.documentElement.style.setProperty('--tea-shadow', theme.shadow);
    if (instant) {
      void document.documentElement.offsetWidth;
      document.documentElement.classList.remove('notr');
    }
  };

  const swapMaskedTitle = (newText, dir) => {
    if (!titleMask) return;
    const oldEl = titleMask.querySelector('.readout-title-current');
    if (prefersReducedMotion || typeof Element.prototype.animate !== 'function' || !oldEl) {
      if (oldEl) oldEl.textContent = newText;
      return;
    }

    oldEl.classList.remove('readout-title-current');
    oldEl.classList.add('readout-title-leaving');

    const incoming = document.createElement('h3');
    incoming.className = 'readout-title-current';
    incoming.textContent = newText;
    titleMask.appendChild(incoming);

    const outAnim = oldEl.animate(
      [{ transform: 'translateY(0)' }, { transform: `translateY(${-dir * 108}%)` }],
      { duration: 480, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' }
    );
    outAnim.finished.then(() => oldEl.remove()).catch(() => oldEl.remove());

    incoming.animate(
      [{ transform: `translateY(${dir * 108}%)` }, { transform: 'translateY(0)' }],
      { duration: 560, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'both' }
    );
  };

  const setTeaDimension = (nextIdx) => {
    const bounded = (nextIdx + dimOrder.length) % dimOrder.length;
    if (bounded === currentDimIdx) return;

    const dir = bounded > currentDimIdx ? 1 : -1;
    currentDimIdx = bounded;
    const key = dimOrder[currentDimIdx];
    const theme = teaThemes[key];

    applyTeaTheme(key, false);
    if (teaCounter) {
      teaCounter.textContent = `0${currentDimIdx + 1} / 0${dimOrder.length}`;
    }

    puzzleTiles.forEach((tile) => {
      const isCurrent = tile.getAttribute('data-dim') === key;
      tile.classList.toggle('is-active', isCurrent);
      tile.setAttribute('aria-selected', String(isCurrent));
    });

    swapMaskedTitle(theme.title, dir);

    dimPanels.forEach((panel) => {
      const isCurrent = panel.id === `dim-${key}`;
      panel.classList.toggle('is-active', isCurrent);
      panel.hidden = !isCurrent;

      if (isCurrent && !prefersReducedMotion && typeof panel.animate === 'function') {
        panel.animate(
          [
            { opacity: 0, transform: `translateX(${dir * 26}px)` },
            { opacity: 1, transform: 'translateX(0)' },
          ],
          { duration: 440, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
    });
  };

  applyTeaTheme('comunicacao', true);

  puzzleTiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      const idx = Number(tile.getAttribute('data-index'));
      if (!Number.isNaN(idx)) setTeaDimension(idx);
    });
  });

  if (teaPrev) teaPrev.addEventListener('click', () => setTeaDimension(currentDimIdx - 1));
  if (teaNext) teaNext.addEventListener('click', () => setTeaDimension(currentDimIdx + 1));

  /* =========================================================
     7. Folha Editorial dos Símbolos (clip-path WAAPI estilo Leon Vasari)
     ========================================================= */
  const symbolData = {
    'quebra-cabeca': {
      tag: 'Símbolo 01 · Identidade da A4',
      kicker: 'Cores primárias e encaixe',
      title: 'Quebra-Cabeça Colorido',
      lead: 'Presente na marca oficial da A4 – Associação dos Amigos dos Autistas de Areia.',
      body: 'Criado originalmente na década de 1960 e popularizado no laço colorido nos anos 1990, o padrão de peças em azul-escuro, azul-claro, amarelo e vermelho representa a diversidade de famílias, trajetórias e possibilidades no Transtorno do Espectro Autista.',
      note: 'Na A4, cada peça simboliza o encontro entre família, escola, saúde e comunidade em Areia/PB.',
    },
    infinito: {
      tag: 'Símbolo 02 · Neurodiversidade',
      kicker: 'Espectro contínuo',
      title: 'Infinito Colorido',
      lead: 'Adotado globalmente pelo movimento da neurodiversidade e por pessoas autistas.',
      body: 'O laço do infinito com o espectro de cores representa a pluralidade humana: infinitas formas de pensar, sentir, aprender e se comunicar, sem a ideia de "peça que falta", celebrando a pessoa autista por inteiro.',
      note: 'Respeitar a neurodiversidade é adaptar ambientes para que todos possam participar com dignidade.',
    },
    'abril-azul': {
      tag: 'Símbolo 03 · Conscientização',
      kicker: '2 de Abril · Dia Mundial',
      title: 'Azul e Abril Azul',
      lead: 'Instituído pela ONU em 2007 para dar visibilidade à causa do autismo no mundo todo.',
      body: 'Durante todo o mês de abril, monumentos, escolas, associações e famílias se vestem de azul para ampliar o diálogo público, combater o preconceito e cobrar políticas de diagnóstico precoce e inclusão.',
      note: 'Em Areia/PB, a A4 promove palestras, encontros e audiências públicas para transformar conscientização em direitos.',
    },
    girassol: {
      tag: 'Símbolo 04 · Lei nº 14.624/2023',
      kicker: 'Deficiências não visíveis',
      title: 'Cordão de Girassol',
      lead: 'Reconhecido oficialmente no Brasil como instrumento auxiliar de identificação de deficiências ocultas.',
      body: 'Usado de forma opcional por pessoas com TEA e outras condições não aparentes, o cordão com desenhos de girassóis sinaliza a estabelecimentos, transportes e serviços públicos que aquela pessoa pode precisar de compreensão, paciência e atendimento prioritário.',
      note: 'O uso do cordão não substitui o laudo ou a CIPTEA quando exigidos, mas agiliza o acolhimento no dia a dia.',
    },
  };

  const symbolSheet = document.getElementById('symbol-sheet');
  const sheetClose = document.getElementById('sheet-close');
  const sheetTag = document.getElementById('sheet-tag');
  const sheetKicker = document.getElementById('sheet-kicker');
  const sheetTitle = document.getElementById('sheet-title');
  const sheetLead = document.getElementById('sheet-lead');
  const sheetBody = document.getElementById('sheet-body');
  const sheetNote = document.getElementById('sheet-note');
  const sheetArtwork = document.getElementById('sheet-artwork');
  let activeSymbolTrigger = null;

  const getClipFromRect = (rect) => {
    const top = Math.max(0, Math.round(rect.top));
    const left = Math.max(0, Math.round(rect.left));
    const right = Math.max(0, Math.round(window.innerWidth - rect.right));
    const bottom = Math.max(0, Math.round(window.innerHeight - rect.bottom));
    return `inset(${top}px ${right}px ${bottom}px ${left}px round 14px)`;
  };

  const openSymbolSheet = (card) => {
    if (!symbolSheet) return;
    const key = card.getAttribute('data-symbol');
    const data = symbolData[key];
    if (!data) return;

    activeSymbolTrigger = card;
    if (sheetTag) sheetTag.textContent = data.tag;
    if (sheetKicker) sheetKicker.textContent = data.kicker;
    if (sheetTitle) sheetTitle.textContent = data.title;
    if (sheetLead) sheetLead.textContent = data.lead;
    if (sheetBody) sheetBody.textContent = data.body;
    if (sheetNote) sheetNote.textContent = data.note;

    if (sheetArtwork) {
      sheetArtwork.innerHTML = '';
      const svg = card.querySelector('svg');
      if (svg) sheetArtwork.appendChild(svg.cloneNode(true));
    }

    const rect = card.getBoundingClientRect();
    symbolSheet.hidden = false;
    symbolSheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (!prefersReducedMotion && typeof symbolSheet.animate === 'function') {
      const fromClip = getClipFromRect(rect);
      symbolSheet.animate(
        [
          { clipPath: fromClip, transform: 'rotate(-2deg)' },
          { clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: 'rotate(0deg)' },
        ],
        { duration: 760, easing: 'cubic-bezier(0.76, 0, 0.18, 1)', fill: 'both' }
      );

      symbolSheet.querySelectorAll('.sheet-mask > *').forEach((line, idx) => {
        line.animate(
          [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
          {
            duration: 680,
            delay: 340 + idx * 65,
            easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
            fill: 'backwards',
          }
        );
      });

      if (sheetArtwork) {
        sheetArtwork.animate(
          [
            { opacity: 0, transform: 'scale(0.88)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 700, delay: 360, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' }
        );
      }
    }

    if (sheetClose) sheetClose.focus();
  };

  const closeSymbolSheet = () => {
    if (!symbolSheet || symbolSheet.hidden) return;
    const finishClose = () => {
      symbolSheet.hidden = true;
      symbolSheet.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      symbolSheet.getAnimations().forEach((a) => a.cancel());
      if (activeSymbolTrigger) activeSymbolTrigger.focus();
    };

    if (!prefersReducedMotion && activeSymbolTrigger && typeof symbolSheet.animate === 'function') {
      const toClip = getClipFromRect(activeSymbolTrigger.getBoundingClientRect());
      const anim = symbolSheet.animate(
        [
          { clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: 'rotate(0deg)' },
          { clipPath: toClip, transform: 'rotate(-2deg)' },
        ],
        { duration: 540, easing: 'cubic-bezier(0.76, 0, 0.18, 1)', fill: 'forwards' }
      );
      anim.finished.then(finishClose).catch(finishClose);
    } else {
      finishClose();
    }
  };

  document.querySelectorAll('.symbol-card').forEach((card) => {
    card.addEventListener('click', () => openSymbolSheet(card));
  });

  if (sheetClose) sheetClose.addEventListener('click', closeSymbolSheet);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && symbolSheet && !symbolSheet.hidden) {
      closeSymbolSheet();
    }
  });

  /* =========================================================
     8. Sanfona Exclusiva (FAQ)
     ========================================================= */
  const triggers = document.querySelectorAll('.accordion-trigger');
  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const currentItem = trigger.closest('.accordion-item');
      const currentPanel = currentItem ? currentItem.querySelector('.accordion-panel') : null;
      if (!currentItem || !currentPanel) return;

      const wasExpanded = trigger.getAttribute('aria-expanded') === 'true';

      triggers.forEach((otherTrigger) => {
        const otherItem = otherTrigger.closest('.accordion-item');
        const otherPanel = otherItem ? otherItem.querySelector('.accordion-panel') : null;
        const otherIcon = otherTrigger.querySelector('.accordion-icon');

        otherTrigger.setAttribute('aria-expanded', 'false');
        if (otherItem) otherItem.classList.remove('is-open');
        if (otherPanel) otherPanel.classList.remove('is-open');
        if (otherIcon) otherIcon.textContent = '+';
      });

      if (!wasExpanded) {
        const currentIcon = trigger.querySelector('.accordion-icon');
        trigger.setAttribute('aria-expanded', 'true');
        currentItem.classList.add('is-open');
        currentPanel.classList.add('is-open');
        if (currentIcon) currentIcon.textContent = '−';
      }
    });
  });

  /* =========================================================
     9. Cópia da Chave PIX com Squish WAAPI (estilo Aero Drift/Nocturne)
     ========================================================= */
  const copyButtons = document.querySelectorAll('.copy-btn');
  const feedback = document.querySelector('.copy-feedback');

  copyButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      const value = button.getAttribute('data-copy');
      if (!value) return;

      if (!prefersReducedMotion && typeof button.animate === 'function') {
        button.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.14, 0.84)', offset: 0.28 },
            { transform: 'scale(0.95, 1.07)', offset: 0.6 },
            { transform: 'scale(1)' },
          ],
          { duration: 480, easing: 'ease-out' }
        );
      }

      try {
        await navigator.clipboard.writeText(value);
        if (feedback) {
          feedback.textContent = `Chave PIX copiada: ${value}`;
          if (!prefersReducedMotion && typeof feedback.animate === 'function') {
            feedback.animate(
              [
                { opacity: 0, transform: 'translateY(6px) scale(0.96)' },
                { opacity: 1, transform: 'translateY(0) scale(1)' },
              ],
              { duration: 360, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
            );
          }
        }
      } catch {
        if (feedback) {
          feedback.textContent = `Chave PIX (CNPJ): ${value}`;
        }
      }
    });
  });

  /* =========================================================
     10. Mensagem após 3 minutos para doação e visita à sede
     ========================================================= */
  const toast = document.getElementById('aviso-doacao-visita');
  if (toast) {
    const INVITE_DELAY_MS = 3 * 60 * 1000;
    const STORAGE_KEY = 'a4_aviso_fechado';
    const isPreview = new URLSearchParams(window.location.search).get('preview-aviso') === '1';

    const showToast = () => {
      if (!isPreview && sessionStorage.getItem(STORAGE_KEY) === '1') return;
      toast.hidden = false;
      toast.setAttribute('aria-hidden', 'false');
      requestAnimationFrame(() => {
        toast.classList.add('is-open');
      });
    };

    const closeToast = () => {
      toast.classList.remove('is-open');
      toast.setAttribute('aria-hidden', 'true');
      sessionStorage.setItem(STORAGE_KEY, '1');
      setTimeout(() => {
        toast.hidden = true;
      }, 350);
    };

    const closeBtn = toast.querySelector('.toast-close');
    if (closeBtn) closeBtn.addEventListener('click', closeToast);

    toast.querySelectorAll('.toast-link').forEach((link) => {
      link.addEventListener('click', closeToast);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toast.classList.contains('is-open')) {
        closeToast();
      }
    });

    if (isPreview) {
      showToast();
    } else {
      setTimeout(showToast, INVITE_DELAY_MS);
    }
  }
});
