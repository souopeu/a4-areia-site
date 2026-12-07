document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasWAAPI = typeof Element.prototype.animate === 'function';
  const smoothstep = (x) => {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  };

  /* ========================================================================
     1. MENU MOBILE & INDICADOR DESLIZANTE DE NAVEGAÇÃO
     ======================================================================== */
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
    siteNav.querySelectorAll('a').forEach((l) => l.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  const navIndicator = document.querySelector('.nav-indicator');
  const navLinks = Array.from(document.querySelectorAll('.site-nav ul a[data-section]'));
  const moveNavIndicator = (activeLink) => {
    if (!navIndicator || !activeLink || window.innerWidth <= 920) return;
    navLinks.forEach((l) => l.classList.toggle('is-current', l === activeLink));
    navIndicator.style.width = `${activeLink.offsetWidth}px`;
    navIndicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
    navIndicator.style.opacity = '1';
  };

  if (navLinks.length && 'IntersectionObserver' in window) {
    const sectionMap = new Map(navLinks.map((l) => [l.getAttribute('data-section'), l]));
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const link = sectionMap.get(entry.target.id);
            if (link) moveNavIndicator(link);
          }
        });
      },
      { rootMargin: '-32% 0px -52% 0px', threshold: 0 }
    );
    sectionMap.forEach((_, id) => {
      const el = document.getElementById(id);
      if (el) navObs.observe(el);
    });
    window.addEventListener('resize', () => {
      const cur = navLinks.find((l) => l.classList.contains('is-current'));
      if (cur) moveNavIndicator(cur);
    });
  }

  /* ========================================================================
     2. HERO STAGE — AERO DRIFT + NOCTURNE (4 TEMAS @property + GHOST STREAK)
     ======================================================================== */
  const heroSlides = [
    {
      num: '01',
      giant: ['A4', 'AREIA'],
      name: 'Acolhimento',
      sub: 'REDE DE FAMÍLIAS · TEA',
      theme: {
        bgA: '#062b8c', bgB: '#1e4fd6', bgDeep: '#031340', glow: '#60a5fa',
        hInk: '#ffffff', hSub: '#dbeafe', esp: '#041952', gold: '#facc15',
        tip: '#38bdf8', sh: '#020c2c', hexS: '#facc15', keyInk: '#062b8c',
      },
    },
    {
      num: '02',
      giant: ['APOIO', 'REAL'],
      name: 'União Familiar',
      sub: 'ESCUTA · ORIENTAÇÃO',
      theme: {
        bgA: '#0369a1', bgB: '#0ea5e9', bgDeep: '#082f49', glow: '#bae6fd',
        hInk: '#ffffff', hSub: '#e0f2fe', esp: '#082f49', gold: '#fde047',
        tip: '#7dd3fc', sh: '#052238', hexS: '#fde047', keyInk: '#0369a1',
      },
    },
    {
      num: '03',
      giant: ['ESPECTRO', 'ÚNICO'],
      name: 'Inclusão no TEA',
      sub: 'CONSCIENTIZAÇÃO · RESPEITO',
      theme: {
        bgA: '#b45309', bgB: '#eab308', bgDeep: '#713f12', glow: '#fef08a',
        hInk: '#ffffff', hSub: '#fef9c3', esp: '#422006', gold: '#fef08a',
        tip: '#facc15', sh: '#422006', hexS: '#fef08a', keyInk: '#713f12',
      },
    },
    {
      num: '04',
      giant: ['VOZ', 'ATIVA'],
      name: 'Políticas Públicas',
      sub: 'CÂMARA · EDUCAÇÃO · SAÚDE',
      theme: {
        bgA: '#991b1b', bgB: '#dc2626', bgDeep: '#450a0a', glow: '#fca5a5',
        hInk: '#ffffff', hSub: '#fee2e2', esp: '#450a0a', gold: '#facc15',
        tip: '#f87171', sh: '#3b0707', hexS: '#facc15', keyInk: '#991b1b',
      },
    },
  ];

  const heroEl = document.getElementById('inicio');
  const heroGiant = document.getElementById('hero-giant');
  const heroStage = document.getElementById('hero-center-stage');
  const heroShadow = document.getElementById('hero-shadow');
  const heroLayers = Array.from(document.querySelectorAll('.hero-visual-layer'));
  const heroThumbs = Array.from(document.querySelectorAll('.sel-thumb'));
  const selPill = document.getElementById('sel-pill');
  const heroPrev = document.getElementById('hero-prev');
  const heroNext = document.getElementById('hero-next');
  const hexNumEl = document.getElementById('hex-model-num');
  const hexNameEl = document.getElementById('hex-model-name');
  const hexSubEl = document.getElementById('hex-model-sub');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  let heroIdx = 0;
  let heroBusy = false;
  let heroQueued = null;
  let giantToken = 0;
  let heroFloatOn = false;
  let heroAutoplayTimer = null;

  const setHeroTheme = (themeObj, instant) => {
    const root = document.documentElement;
    if (instant) root.classList.add('notr');
    Object.entries(themeObj).forEach(([k, v]) => root.style.setProperty(`--${k}`, v));
    if (themeMeta && themeObj.bgA) themeMeta.setAttribute('content', themeObj.bgA);
    if (instant) {
      void root.offsetWidth;
      root.classList.remove('notr');
    }
  };

  const buildGiantWords = (words) => {
    if (!heroGiant) return [];
    heroGiant.innerHTML = '';
    const chars = [];
    words.forEach((word) => {
      const wSpan = document.createElement('span');
      wSpan.className = 'w';
      Array.from(word).forEach((ch) => {
        const cSpan = document.createElement('span');
        cSpan.className = 'ch';
        cSpan.textContent = ch;
        wSpan.appendChild(cSpan);
        chars.push(cSpan);
      });
      heroGiant.appendChild(wSpan);
    });
    return chars;
  };

  const slideMaskText = (el, newText) => {
    if (!el) return;
    if (prefersReducedMotion || !hasWAAPI) {
      el.textContent = newText;
      return;
    }
    const out = el.animate(
      [
        { transform: 'translateY(0)', opacity: 1 },
        { transform: 'translateY(-105%)', opacity: 0 },
      ],
      { duration: 240, easing: 'ease-in', fill: 'forwards' }
    );
    out.finished.then(() => {
      el.textContent = newText;
      el.animate(
        [
          { transform: 'translateY(105%)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 },
        ],
        { duration: 400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );
    }).catch(() => {
      el.textContent = newText;
    });
  };

  const positionSelPill = (idx, animate) => {
    if (!selPill || !heroThumbs[idx]) return;
    const thumb = heroThumbs[idx];
    const targetX = thumb.offsetLeft + thumb.offsetWidth / 2 - selPill.offsetWidth / 2;
    if (!animate || prefersReducedMotion || !hasWAAPI) {
      selPill.style.transform = `translateX(${targetX}px)`;
      return;
    }
    const curTransform = getComputedStyle(selPill).transform;
    const anim = selPill.animate(
      [
        { transform: curTransform === 'none' ? `translateX(${targetX}px)` : curTransform },
        { transform: `translateX(${targetX}px)` },
      ],
      { duration: 720, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
    );
    anim.finished.then(() => {
      selPill.style.transform = `translateX(${targetX}px)`;
      anim.cancel();
    }).catch(() => {});
  };

  const spawnGhostStreak = (sourceLayer, dir) => {
    if (!heroStage || prefersReducedMotion || !hasWAAPI) return;
    const opacities = [0.42, 0.24, 0.12];
    opacities.forEach((op, idx) => {
      const ghost = document.createElement('div');
      ghost.className = 'hero-visual-ghost';
      ghost.setAttribute('aria-hidden', 'true');
      const img = sourceLayer.querySelector('img');
      if (img) ghost.appendChild(img.cloneNode(true));
      heroStage.appendChild(ghost);
      const offsetMult = 1 + (idx + 1) * 0.22;
      const anim = ghost.animate(
        [
          { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: op },
          {
            transform: `translate3d(${-dir * 38 * offsetMult}%, 0, 0) rotate(${-dir * 8 * offsetMult}deg)`,
            opacity: 0,
          },
        ],
        { duration: 380 + idx * 45, easing: 'cubic-bezier(0.45, 0, 0.55, 1)', fill: 'forwards' }
      );
      anim.finished.then(() => ghost.remove()).catch(() => ghost.remove());
    });
  };

  const stopHeroAutoplay = () => {
    if (heroAutoplayTimer) {
      clearInterval(heroAutoplayTimer);
      heroAutoplayTimer = null;
    }
  };

  const goHero = (nextIdx, userTriggered = false) => {
    if (userTriggered) stopHeroAutoplay();
    const target = (nextIdx + heroSlides.length) % heroSlides.length;
    if (target === heroIdx) return;
    if (heroBusy) {
      heroQueued = target;
      return;
    }

    const oldIdx = heroIdx;
    const dir = target > oldIdx ? 1 : -1;
    heroIdx = target;
    const slide = heroSlides[heroIdx];

    setHeroTheme(slide.theme, false);
    slideMaskText(hexNumEl, slide.num);
    slideMaskText(hexNameEl, slide.name);
    slideMaskText(hexSubEl, slide.sub);

    heroThumbs.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === heroIdx);
      btn.setAttribute('aria-pressed', String(i === heroIdx));
    });
    positionSelPill(heroIdx, true);

    const oldLayer = heroLayers[oldIdx];
    const newLayer = heroLayers[heroIdx];

    if (prefersReducedMotion || !hasWAAPI) {
      if (oldLayer) oldLayer.classList.remove('is-active');
      if (newLayer) newLayer.classList.add('is-active');
      buildGiantWords(slide.giant);
      return;
    }

    heroBusy = true;

    // 1. Outgoing visual + Nocturne motion-blur ghost streak
    if (oldLayer) {
      spawnGhostStreak(oldLayer, dir);
      const outAnim = oldLayer.animate(
        [
          { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1 },
          { transform: `translate3d(${-dir * 34}%, 0, 0) rotate(${-dir * 7}deg)`, opacity: 0 },
        ],
        { duration: 380, easing: 'cubic-bezier(0.45, 0, 0.55, 1)', fill: 'forwards' }
      );
      outAnim.finished.then(() => {
        oldLayer.classList.remove('is-active');
        outAnim.cancel();
      }).catch(() => oldLayer.classList.remove('is-active'));
    }

    // 2. Incoming visual glides in after outgoing clears
    if (newLayer) {
      newLayer.classList.add('is-active');
      const inAnim = newLayer.animate(
        [
          { transform: `translate3d(${dir * 34}%, 0, 0) rotate(${dir * 7}deg)`, opacity: 0 },
          { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1 },
        ],
        { duration: 820, delay: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }
      );
      inAnim.finished.then(() => {
        inAnim.cancel();
        heroBusy = false;
        if (heroQueued !== null) {
          const q = heroQueued;
          heroQueued = null;
          goHero(q, false);
        }
      }).catch(() => {
        heroBusy = false;
      });
    } else {
      heroBusy = false;
    }

    // 3. Floor shadow dips and returns
    if (heroShadow) {
      heroShadow.animate(
        [{ opacity: 1 }, { opacity: 0.32, offset: 0.38 }, { opacity: 1 }],
        { duration: 1050, easing: 'ease-in-out' }
      );
    }

    // 4. Giant letters sink and rise letter by letter (Aero Drift)
    const token = ++giantToken;
    const oldChars = heroGiant ? Array.from(heroGiant.querySelectorAll('.ch')) : [];
    const sinkPromises = oldChars.map((ch, k) =>
      ch.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(110%)' }],
        { duration: 300, delay: k * 14, easing: 'cubic-bezier(0.5, 0, 0.75, 0)', fill: 'forwards' }
      ).finished
    );

    Promise.allSettled(sinkPromises).then(() => {
      if (token !== giantToken) return;
      const newChars = buildGiantWords(slide.giant);
      newChars.forEach((ch, k) => {
        ch.animate(
          [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
          { duration: 820, delay: k * 32, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }
        );
      });
    });
  };

  // Hero Intro Timeline (WAAPI)
  const initHero = () => {
    setHeroTheme(heroSlides[0].theme, true);
    const introChars = buildGiantWords(heroSlides[0].giant);
    positionSelPill(0, false);

    if (!heroEl) return;
    heroEl.classList.remove('pre');

    if (prefersReducedMotion || !hasWAAPI) {
      heroFloatOn = true;
      return;
    }

    introChars.forEach((ch, k) => {
      ch.animate(
        [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
        { duration: 980, delay: 110 + k * 42, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }
      );
    });

    if (heroStage) {
      const drop = heroStage.animate(
        [
          { opacity: 0, transform: 'translateY(-14%) scale(0.94) rotate(-4deg)' },
          { opacity: 1, offset: 0.36 },
          { opacity: 1, transform: 'translateY(1.2%) scale(1.006) rotate(0.4deg)', offset: 0.72 },
          { opacity: 1, transform: 'translateY(0) scale(1) rotate(0deg)' },
        ],
        { duration: 1450, delay: 320, easing: 'cubic-bezier(0.33, 1, 0.68, 1)', fill: 'backwards' }
      );
      drop.finished.then(() => { heroFloatOn = true; }).catch(() => { heroFloatOn = true; });
    } else {
      heroFloatOn = true;
    }

    if (heroShadow) {
      heroShadow.animate(
        [{ opacity: 0, transform: 'scale(0.5, 0.6)' }, { opacity: 1, transform: 'scale(1, 1)' }],
        { duration: 1200, delay: 460, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
      );
    }

    heroEl.querySelectorAll('.hero-fade').forEach((el, k) => {
      el.animate(
        [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 760, delay: 460 + k * 85, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
      );
    });

    heroEl.querySelectorAll('.sel-arrow, .sel-thumb').forEach((el, k) => {
      const isAct = el.classList.contains('is-active');
      const endY = isAct ? (window.innerWidth <= 560 ? '-12px' : '-16px') : '0px';
      el.animate(
        [
          { opacity: 0, transform: `translateY(${endY}) scale(0.58)` },
          { opacity: 1, transform: `translateY(${endY}) scale(1)` },
        ],
        { duration: 680, delay: 680 + k * 55, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'backwards' }
      );
    });

    if (selPill) {
      selPill.animate(
        [
          { clipPath: 'inset(65% 0 0 0 round 999px)' },
          { clipPath: 'inset(0 0 0 0 round 999px)' },
        ],
        { duration: 700, delay: 880, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
      );
    }

    heroAutoplayTimer = setInterval(() => {
      if (!document.hidden && !heroBusy) goHero(heroIdx + 1, false);
    }, 5200);
  };

  heroThumbs.forEach((btn, idx) => btn.addEventListener('click', () => goHero(idx, true)));
  if (heroPrev) heroPrev.addEventListener('click', () => goHero(heroIdx - 1, true));
  if (heroNext) heroNext.addEventListener('click', () => goHero(heroIdx + 1, true));
  window.addEventListener('resize', () => positionSelPill(heroIdx, false));

  let heroIntroStarted = false;
  const startHero = () => {
    if (heroIntroStarted) return;
    heroIntroStarted = true;
    initHero();
  };
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startHero);
    setTimeout(startHero, 650);
  } else {
    startHero();
  }

  /* ========================================================================
     3. ESTANTE 3D INTERATIVA (LEON VASARI VHS SHELF + INK-BLOT DETAIL SHEET)
     ======================================================================== */
  const shelfVolumes = [
    {
      id: 'quebra-cabeca', num: '01', cat: 'simbolos', color: 'vol-navy',
      title: 'Quebra-Cabeça A4', sub: 'SÍMBOLO OFICIAL · IDENTIDADE',
      kicker: 'Cores primárias e encaixe',
      lead: 'Presente na marca oficial da A4 – Associação dos Amigos dos Autistas de Areia.',
      body: 'O padrão de peças em azul-escuro, azul-claro, amarelo e vermelho simboliza a diversidade de famílias, trajetórias e caminhos dentro do Transtorno do Espectro Autista.',
      note: 'Na A4, cada peça representa o elo entre família, escola, saúde e comunidade em Areia/PB.',
      svg: '<path d="M22 10h8a5 5 0 1 1 10 0h8v12a5 5 0 1 1 0 10v12H38a5 5 0 1 0-10 0H18V32a5 5 0 1 0 0-10V10h4z" fill="#ffffff"/><circle cx="24" cy="24" r="4" fill="#38BDF8"/><circle cx="40" cy="24" r="4" fill="#FACC15"/><circle cx="32" cy="38" r="4" fill="#EF4444"/>',
      posterBg: '#062b8c',
    },
    {
      id: 'infinito', num: '02', cat: 'simbolos', color: 'vol-sky',
      title: 'Infinito Colorido', sub: 'NEURODIVERSIDADE · ESPECTRO',
      kicker: 'Possibilidades infinitas',
      lead: 'Adotado mundialmente pelo movimento da neurodiversidade e por pessoas autistas.',
      body: 'O laço do infinito no espectro de cores celebra a pluralidade humana: infinitas formas de pensar, sentir, aprender e se comunicar, valorizando cada pessoa autista por inteiro.',
      note: 'Incluir é adaptar ambientes para que todas as mentes possam participar com dignidade.',
      svg: '<path d="M18 40c-6 0-10-4-10-9s4-9 10-9c7 0 11 9 11 9s4 9 11 9c6 0 10-4 10-9s-4-9-10-9c-7 0-11 9-11 9s-4 9-11 9z" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>',
      posterBg: '#0284c7',
    },
    {
      id: 'abril-azul', num: '03', cat: 'simbolos', color: 'vol-navy',
      title: 'Abril Azul', sub: '2 DE ABRIL · CONSCIENTIZAÇÃO',
      kicker: 'Dia Mundial do Autismo',
      lead: 'Instituído pela ONU em 2007 para dar visibilidade à causa do autismo no mundo todo.',
      body: 'Durante o mês de abril, associações, escolas e famílias se mobilizam para combater o preconceito, ampliar o acesso à informação e fortalecer o diagnóstico e o acolhimento.',
      note: 'Em Areia/PB, a A4 realiza encontros, palestras e ações comunitárias de conscientização.',
      svg: '<path d="M32 52s-16-9.5-20.5-18.5C7.5 25.5 12 16 20.5 16c4.8 0 8.7 2.5 11.5 6.2C34.8 18.5 38.7 16 43.5 16 52 16 56.5 25.5 52.5 33.5 48 42.5 32 52 32 52z" fill="#38BDF8"/>',
      posterBg: '#082f49',
    },
    {
      id: 'girassol', num: '04', cat: 'simbolos', color: 'vol-yellow',
      title: 'Cordão de Girassol', sub: 'LEI 14.624/2023 · DEFICIÊNCIAS OCULTAS',
      kicker: 'Identificação reconhecida em lei',
      lead: 'Instrumento nacional para sinalizar deficiências não visíveis, incluindo o TEA.',
      body: 'Usado de forma opcional em locais públicos, transportes e comércios, indica que a pessoa pode precisar de compreensão, paciência, redução de estímulos e atendimento prioritário.',
      note: 'Facilita o respeito imediato no cotidiano, sem substituir o laudo ou a CIPTEA quando exigidos.',
      svg: '<circle cx="32" cy="32" r="22" fill="#FEF08A"/><circle cx="32" cy="32" r="14" fill="#FACC15"/><circle cx="32" cy="32" r="7" fill="#78350F"/>',
      posterBg: '#ca8a04',
    },
    {
      id: 'berenice-piana', num: '05', cat: 'direitos', color: 'vol-red',
      title: 'Lei Berenice Piana', sub: 'LEI Nº 12.764/2012 · MARCO LEGAL',
      kicker: 'Política Nacional de Proteção',
      lead: 'Reconhece a pessoa com TEA como pessoa com deficiência para todos os efeitos legais.',
      body: 'Garante acesso a diagnóstico precoce, atendimento multiprofissional no SUS, educação inclusiva em escolas regulares com acompanhante especializado quando necessário e proteção contra discriminação.',
      note: 'Um marco conquistado pela mobilização de mães e famílias brasileiras.',
      svg: '<path d="M32 10l20 8v14c0 12-8.5 20.5-20 24-11.5-3.5-20-12-20-24V18l20-8z" fill="none" stroke="#ffffff" stroke-width="4"/><path d="M23 32l6 6 12-13" fill="none" stroke="#FACC15" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
      posterBg: '#b91c1c',
    },
    {
      id: 'ciptea', num: '06', cat: 'direitos', color: 'vol-sky',
      title: 'Carteira CIPTEA', sub: 'LEI ROMEO MION · 13.977/2020',
      kicker: 'Identificação e Prioridade',
      lead: 'Carteira de Identificação da Pessoa com Transtorno do Espectro Autista.',
      body: 'Emitida gratuitamente por órgãos estaduais e municipais, assegura atenção integral, pronto atendimento e prioridade em serviços públicos e privados — especialmente em saúde, educação e assistência social.',
      note: 'Orientações sobre documentos e acesso podem ser trocadas na rede de famílias da A4.',
      svg: '<rect x="10" y="16" width="44" height="32" rx="5" fill="none" stroke="#ffffff" stroke-width="4"/><circle cx="23" cy="30" r="5" fill="#FACC15"/><path d="M33 27h13M33 35h9" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>',
      posterBg: '#0369a1',
    },
    {
      id: 'camara-areia', num: '07', cat: 'a4', color: 'vol-navy',
      title: 'Câmara de Areia', sub: 'POLÍTICAS PÚBLICAS · AREIA/PB',
      kicker: 'Atuação Institucional',
      lead: 'Diálogo permanente da A4 com o Legislativo e as secretarias municipais.',
      body: 'A associação participa de audiências públicas, sessões legislativas e encontros com as secretarias de Educação, Saúde e Assistência Social levando propostas reais das famílias de Areia.',
      note: 'Transparência e participação cidadã para melhorar o atendimento local.',
      svg: '<path d="M12 50h40M16 50V26l16-10 16 10v24M26 50V36h12v14" fill="none" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/>',
      posterBg: '#041952',
    },
    {
      id: 'rede-familias', num: '08', cat: 'a4', color: 'vol-yellow',
      title: 'Rede de Famílias', sub: 'DESDE 2019 · FILANTROPIA',
      kicker: 'Gestão Familiar · CNPJ 2022',
      lead: 'Nascida em 2019 da união de pais e familiares em Areia/PB.',
      body: 'Realizamos palestras com psicólogos, pedagogos e psicopedagogos, rodas de escuta e acolhimento contínuo para que nenhuma família caminhe sozinha após o diagnóstico.',
      note: 'Associação de Amigos dos Autistas de Areia – A4 · CNPJ 46.571.916/0001-00.',
      svg: '<circle cx="22" cy="24" r="6" fill="#041952"/><circle cx="42" cy="24" r="6" fill="#041952"/><path d="M12 46c0-7 4.5-11 10-11s10 4 10 11M32 46c0-7 4.5-11 10-11s10 4 10 11" fill="none" stroke="#041952" stroke-width="4" stroke-linecap="round"/>',
      posterBg: '#b45309',
    },
  ];

  const shelfViewport = document.getElementById('shelf-viewport');
  const shelfStage = document.getElementById('shelf-stage');
  const shelfOpenRing = document.getElementById('shelf-open-ring');
  const shelfPrev = document.getElementById('shelf-prev');
  const shelfNext = document.getElementById('shelf-next');
  const shelfCapTitle = document.getElementById('shelf-cap-title');
  const shelfCapSub = document.getElementById('shelf-cap-sub');
  const shelfTabs = Array.from(document.querySelectorAll('.shelf-tab-btn'));
  const shelfTabInd = document.getElementById('shelf-tab-ind');

  const N = shelfVolumes.length;
  const COPIES = 3;
  const TOTAL = N * COPIES;
  const shelfBoxes = [];

  let shelfS = N + 0; // Start on volume 01 (Quebra-Cabeça A4) in middle copy
  let shelfT = shelfS;
  let shelfActiveIdx = 0;
  let shelfHoverV = -1;
  let shelfDragging = false;
  let shelfDragMoved = false;
  let shelfDragStartX = 0;
  let shelfDragStartT = 0;
  let shelfH = 310;
  let shelfWs = 54;
  let shelfD = 175;
  let shelfGap = 10;
  let shelfTiltX = 0;
  let shelfTiltY = 0;
  let shelfTargetTX = 0;
  let shelfTargetTY = 0;
  let detailOpen = false;

  const measureShelf = () => {
    if (!shelfViewport || !shelfStage) return;
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;visibility:hidden;height:var(--shelf-H)';
    document.body.appendChild(probe);
    shelfH = Math.max(180, probe.getBoundingClientRect().height || 300);
    probe.remove();
    shelfWs = shelfH * 0.175;
    shelfD = shelfH * 0.56;
    shelfGap = shelfH * 0.032;
    shelfStage.style.setProperty('--ws', `${shelfWs}px`);
    shelfStage.style.setProperty('--d', `${shelfD}px`);
  };

  const moveShelfTabIndicator = (cat) => {
    if (!shelfTabInd || !shelfTabs.length) return;
    const targetBtn = shelfTabs.find((b) => b.getAttribute('data-cat') === cat) || shelfTabs[0];
    shelfTabs.forEach((b) => b.classList.toggle('is-active', b === targetBtn));
    shelfTabInd.style.width = `${targetBtn.offsetWidth}px`;
    shelfTabInd.style.transform = `translateX(${targetBtn.offsetLeft}px)`;
  };

  const swapShelfCaption = (container, newText, cls, dir) => {
    if (!container) return;
    const oldEl = container.querySelector(`.${cls}:not(.cap-leaving)`);
    if (prefersReducedMotion || !hasWAAPI || !oldEl) {
      if (oldEl) oldEl.textContent = newText;
      return;
    }
    oldEl.classList.add('cap-leaving');
    const nextEl = document.createElement('span');
    nextEl.className = cls;
    nextEl.textContent = newText;
    container.appendChild(nextEl);

    const outA = oldEl.animate(
      [{ transform: 'translateY(0)' }, { transform: `translateY(${-dir * 108}%)` }],
      { duration: 540, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' }
    );
    outA.finished.then(() => oldEl.remove()).catch(() => oldEl.remove());

    nextEl.animate(
      [{ transform: `translateY(${dir * 108}%)` }, { transform: 'translateY(0)' }],
      { duration: 600, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'both' }
    );
  };

  const setShelfActive = (idx, dir) => {
    if (idx === shelfActiveIdx) return;
    shelfActiveIdx = idx;
    const vol = shelfVolumes[idx];
    swapShelfCaption(shelfCapTitle, vol.title, 'cap-title', dir || 1);
    swapShelfCaption(shelfCapSub, vol.sub, 'cap-sub', dir || 1);
    moveShelfTabIndicator(vol.cat);
  };

  if (shelfStage) {
    measureShelf();
    window.addEventListener('resize', () => {
      measureShelf();
      moveShelfTabIndicator(shelfVolumes[shelfActiveIdx].cat);
    });

    for (let v = 0; v < TOTAL; v += 1) {
      const vol = shelfVolumes[v % N];
      const box = document.createElement('div');
      box.className = `shelf-box ${vol.color}`;
      box.setAttribute('role', 'button');
      box.setAttribute('tabindex', v >= N && v < 2 * N ? '0' : '-1');
      box.setAttribute('aria-label', `${vol.title} — ${vol.sub}`);
      box.innerHTML = `
        <div class="shelf-face shelf-sp">
          <span class="sp-num">${vol.num}</span>
          <span class="sp-title">${vol.title}</span>
          <span class="sp-badge">A4</span>
        </div>
        <div class="shelf-face shelf-cv">
          <div class="cv-top"><span>A4 · AREIA/PB</span><span>${vol.num}</span></div>
          <div class="cv-art"><svg viewBox="0 0 64 64" aria-hidden="true">${vol.svg}</svg></div>
          <div class="cv-bottom"><strong>${vol.title}</strong><span>${vol.sub}</span></div>
        </div>
      `;

      const entry = {
        v,
        volIdx: v % N,
        el: box,
        sp: box.querySelector('.shelf-sp'),
        cv: box.querySelector('.shelf-cv'),
        lift: 0,
      };

      box.addEventListener('pointerenter', () => { shelfHoverV = v; });
      box.addEventListener('pointerleave', () => { if (shelfHoverV === v) shelfHoverV = -1; });
      box.addEventListener('click', () => {
        if (shelfDragMoved) return;
        let r = ((v - shelfS) % TOTAL + TOTAL) % TOTAL;
        if (r > TOTAL / 2) r -= TOTAL;
        if (Math.abs(r) < 0.45) {
          openDetailSheet(entry.volIdx, entry.cv);
        } else {
          shelfT = Math.round(shelfT + r);
        }
      });
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          box.click();
        }
      });

      shelfStage.appendChild(box);
      shelfBoxes.push(entry);
    }

    moveShelfTabIndicator(shelfVolumes[0].cat);

    // Drag to scrub 3D shelf
    if (shelfViewport) {
      shelfViewport.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button.shelf-open-ring')) return;
        shelfDragging = true;
        shelfDragMoved = false;
        shelfDragStartX = e.clientX;
        shelfDragStartT = shelfT;
      });
      window.addEventListener('pointermove', (e) => {
        if (shelfDragging) {
          const dx = e.clientX - shelfDragStartX;
          if (Math.abs(dx) > 5) shelfDragMoved = true;
          if (shelfDragMoved) shelfT = shelfDragStartT - dx / (shelfWs + shelfGap);
        }
        if (supportsHover && shelfViewport && !detailOpen) {
          const rect = shelfViewport.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const onCover =
            Math.abs(e.clientX - cx) < shelfD * 0.65 &&
            Math.abs(e.clientY - cy) < shelfH * 0.55 &&
            Math.abs(shelfT - shelfS) < 0.35;
          if (onCover) {
            shelfTargetTY = ((e.clientX - cx) / (shelfD * 0.65)) * 10;
            shelfTargetTX = -((e.clientY - cy) / (shelfH * 0.55)) * 6.5;
          } else {
            shelfTargetTY = ((e.clientX - cx) / Math.max(1, window.innerWidth)) * 4;
            shelfTargetTX = 0;
          }
        }
      });
      window.addEventListener('pointerup', () => {
        if (shelfDragging) {
          shelfDragging = false;
          shelfT = Math.round(shelfT);
          setTimeout(() => { shelfDragMoved = false; }, 30);
        }
      });
    }

    if (shelfPrev) shelfPrev.addEventListener('click', () => { shelfT = Math.round(shelfT) - 1; });
    if (shelfNext) shelfNext.addEventListener('click', () => { shelfT = Math.round(shelfT) + 1; });

    shelfTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-cat');
        const targetIdx = cat === 'todos' ? 0 : shelfVolumes.findIndex((v) => v.cat === cat);
        if (targetIdx < 0) return;
        const curMod = ((Math.round(shelfT) % N) + N) % N;
        let diff = targetIdx - curMod;
        if (diff > N / 2) diff -= N;
        if (diff < -N / 2) diff += N;
        shelfT = Math.round(shelfT) + diff;
      });
    });

    if (shelfOpenRing) {
      shelfOpenRing.addEventListener('click', () => {
        const activeBox = shelfBoxes.find((b) => {
          let r = ((b.v - shelfS) % TOTAL + TOTAL) % TOTAL;
          if (r > TOTAL / 2) r -= TOTAL;
          return Math.abs(r) < 0.5;
        });
        openDetailSheet(shelfActiveIdx, activeBox ? activeBox.cv : shelfViewport);
      });
    }
  }

  /* ========================================================================
     4. FOLHA EDITORIAL DE DETALHE + MÁSCARA DE TINTA SVG (LEON VASARI)
     ======================================================================== */
  const symbolSheet = document.getElementById('symbol-sheet');
  const sheetClose = document.getElementById('sheet-close');
  const sheetTag = document.getElementById('sheet-tag');
  const sheetKicker = document.getElementById('sheet-kicker');
  const sheetTitle = document.getElementById('sheet-title');
  const sheetLead = document.getElementById('sheet-lead');
  const sheetBody = document.getElementById('sheet-body');
  const sheetNote = document.getElementById('sheet-note');
  const sheetPosterBg = document.getElementById('sheet-poster-bg');
  const sheetPosterArt = document.getElementById('sheet-poster-art');
  const sheetPosterLabel = document.getElementById('sheet-poster-label');
  const inkBlobs = Array.from(document.querySelectorAll('.ink-blob'));
  const inkDelays = [0, 110, 210, 290, 340, 400, 170];
  let inkStartTime = 0;
  let inkRunning = false;
  let sheetOriginEl = null;

  const getClipFromRect = (rect) => {
    const top = Math.max(0, Math.round(rect.top));
    const left = Math.max(0, Math.round(rect.left));
    const right = Math.max(0, Math.round(window.innerWidth - rect.right));
    const bottom = Math.max(0, Math.round(window.innerHeight - rect.bottom));
    return `inset(${top}px ${right}px ${bottom}px ${left}px round 4px)`;
  };

  function openDetailSheet(volIdx, originEl) {
    if (!symbolSheet) return;
    const vol = shelfVolumes[volIdx];
    if (!vol) return;

    detailOpen = true;
    shelfT = Math.round(shelfT);
    sheetOriginEl = originEl;

    if (sheetTag) sheetTag.textContent = `Volume ${vol.num} · ${vol.sub}`;
    if (sheetKicker) sheetKicker.textContent = vol.kicker;
    if (sheetTitle) sheetTitle.textContent = vol.title;
    if (sheetLead) sheetLead.textContent = vol.lead;
    if (sheetBody) sheetBody.textContent = vol.body;
    if (sheetNote) sheetNote.textContent = vol.note;
    if (sheetPosterBg) sheetPosterBg.setAttribute('fill', vol.posterBg);
    if (sheetPosterArt) sheetPosterArt.innerHTML = vol.svg;
    if (sheetPosterLabel) sheetPosterLabel.textContent = vol.title.toUpperCase();

    const rect = originEl ? originEl.getBoundingClientRect() : { top: 200, left: 300, right: 500, bottom: 500 };
    symbolSheet.hidden = false;
    symbolSheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (prefersReducedMotion || !hasWAAPI) {
      inkBlobs.forEach((b) => b.setAttribute('r', '520'));
      if (sheetClose) sheetClose.focus();
      return;
    }

    inkBlobs.forEach((b) => b.setAttribute('r', '0'));

    const fromClip = getClipFromRect(rect);
    symbolSheet.animate(
      [
        { clipPath: fromClip, transform: 'rotate(-4.5deg)' },
        { clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: 'rotate(0deg)' },
      ],
      { duration: 920, easing: 'cubic-bezier(0.76, 0, 0.18, 1)', fill: 'both' }
    );

    symbolSheet.querySelectorAll('.sheet-mask > *').forEach((line, idx) => {
      line.animate(
        [{ transform: 'translateY(112%)' }, { transform: 'translateY(0)' }],
        { duration: 760, delay: 420 + idx * 70, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' }
      );
    });

    // Start SVG Ink-Blot Mask expansion at +420ms
    inkStartTime = performance.now() + 420;
    inkRunning = true;
    if (sheetClose) sheetClose.focus();
  }

  function closeDetailSheet() {
    if (!symbolSheet || symbolSheet.hidden) return;
    inkRunning = false;

    const finish = () => {
      symbolSheet.hidden = true;
      symbolSheet.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      detailOpen = false;
      symbolSheet.getAnimations().forEach((a) => a.cancel());
    };

    if (!prefersReducedMotion && sheetOriginEl && hasWAAPI) {
      const toClip = getClipFromRect(sheetOriginEl.getBoundingClientRect());
      const anim = symbolSheet.animate(
        [
          { clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: 'rotate(0deg)' },
          { clipPath: toClip, transform: 'rotate(-4.5deg)' },
        ],
        { duration: 680, easing: 'cubic-bezier(0.76, 0, 0.18, 1)', fill: 'forwards' }
      );
      anim.finished.then(finish).catch(finish);
    } else {
      finish();
    }
  }

  if (sheetClose) sheetClose.addEventListener('click', closeDetailSheet);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && detailOpen) closeDetailSheet();
  });

  /* ========================================================================
     5. LOOP ÚNICO rAF: HERO PARALAXE/FLOAT + ESTANTE 3D + INK-BLOT + TILT 3D
     ======================================================================== */
  let hTargetX = 0;
  let hTargetY = 0;
  let hMx = 0;
  let hMy = 0;
  const pxEls = Array.from(document.querySelectorAll('.px[data-d]'));

  if (supportsHover && heroEl && !prefersReducedMotion) {
    heroEl.addEventListener('pointermove', (e) => {
      const r = heroEl.getBoundingClientRect();
      hTargetX = ((e.clientX - r.left) / r.width) * 2 - 1;
      hTargetY = ((e.clientY - r.top) / r.height) * 2 - 1;
    });
    heroEl.addEventListener('pointerleave', () => {
      hTargetX = 0;
      hTargetY = 0;
    });
  }

  const tiltStates = [];
  if (supportsHover && !prefersReducedMotion) {
    document.querySelectorAll('.puzzle-tile, .tea-real-photo, .support-card, .editorial-card').forEach((el) => {
      el.classList.add('tilt-3d');
      const st = { el, tx: 0, ty: 0, cx: 0, cy: 0, max: el.classList.contains('puzzle-tile') ? 12 : 5 };
      tiltStates.push(st);
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        st.tx = -((e.clientY - rect.top) / rect.height - 0.5) * st.max;
        st.ty = ((e.clientX - rect.left) / rect.width - 0.5) * st.max;
      });
      el.addEventListener('pointerleave', () => { st.tx = 0; st.ty = 0; });
    });
  }

  let lastFrame = performance.now();
  const masterLoop = (now) => {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    // A. Hero multi-depth parallax + idle float
    if (!prefersReducedMotion) {
      const hEase = 1 - Math.exp(-6.5 * dt);
      hMx += (hTargetX - hMx) * hEase;
      hMy += (hTargetY - hMy) * hEase;

      if (window.innerWidth > 900) {
        for (let i = 0; i < pxEls.length; i += 1) {
          const el = pxEls[i];
          const d = Number(el.getAttribute('data-d')) || 6;
          el.style.translate = `${(-hMx * d * 1.4).toFixed(2)}px ${(-hMy * d * 0.85).toFixed(2)}px`;
        }
      }

      if (heroFloatOn && heroStage) {
        const bob = Math.sin((now / 1000) * ((Math.PI * 2) / 4.2));
        heroStage.style.transform = `translate3d(${(hMx * 9).toFixed(2)}px, ${(bob * -7.5).toFixed(2)}px, 0) rotateY(${(hMx * 9).toFixed(2)}deg) rotateX(${(-hMy * 5).toFixed(2)}deg)`;
        if (heroShadow) {
          heroShadow.style.transform = `scale(${(1 + bob * 0.06).toFixed(3)}, 1)`;
        }
      }

      // Smooth 3D card tilts
      const tEase = 1 - Math.exp(-12 * dt);
      for (let i = 0; i < tiltStates.length; i += 1) {
        const st = tiltStates[i];
        if (Math.abs(st.tx - st.cx) > 0.01 || Math.abs(st.ty - st.cy) > 0.01) {
          st.cx += (st.tx - st.cx) * tEase;
          st.cy += (st.ty - st.cy) * tEase;
          st.el.style.setProperty('--rx', `${st.cx.toFixed(2)}deg`);
          st.el.style.setProperty('--ry', `${st.cy.toFixed(2)}deg`);
        }
      }
    }

    // B. Leon Vasari 3D Shelf continuous physics
    if (shelfBoxes.length) {
      const k = prefersReducedMotion ? 1 : 1 - Math.exp(-(shelfDragging ? 18 : 5.4) * dt);
      shelfS += (shelfT - shelfS) * k;
      if (Math.abs(shelfT - shelfS) < 1e-4) shelfS = shelfT;

      if (shelfS > N * 4) { shelfS -= N * 2; shelfT -= N * 2; }
      if (shelfS < -N * 2) { shelfS += N * 2; shelfT += N * 2; }

      const rounded = ((Math.round(shelfS) % N) + N) % N;
      if (rounded !== shelfActiveIdx) {
        setShelfActive(rounded, shelfT >= shelfS ? 1 : -1);
      }

      const tiltK = prefersReducedMotion ? 1 : 1 - Math.exp(-7 * dt);
      shelfTiltX += (shelfTargetTX - shelfTiltX) * tiltK;
      shelfTiltY += (shelfTargetTY - shelfTiltY) * tiltK;

      const liftK = prefersReducedMotion ? 1 : 1 - Math.exp(-12 * dt);
      const halfW = (shelfViewport ? shelfViewport.offsetWidth : window.innerWidth) / 2;

      for (let i = 0; i < shelfBoxes.length; i += 1) {
        const b = shelfBoxes[i];
        let r = ((b.v - shelfS) % TOTAL + TOTAL) % TOTAL;
        if (r > TOTAL / 2) r -= TOTAL;

        const B = Math.abs(r) < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5;
        const x = r * (shelfWs + shelfGap) + (shelfD - shelfWs + 1.6 * shelfGap) * B;

        if (Math.abs(x) > halfW + shelfD * 1.4) {
          b.el.style.visibility = 'hidden';
          continue;
        }
        b.el.style.visibility = 'visible';

        const o = smoothstep(Math.max(0, 1 - Math.abs(r)));
        const liftTarget = b.v === shelfHoverV && Math.abs(r) > 0.5 ? 1 : 0;
        b.lift += (liftTarget - b.lift) * liftK;

        const rotY = -90 * o + shelfTiltY * o;
        const rotX = shelfTiltX * o;
        const rotZ = -4.5 * o;
        const z = o * 0.2 * shelfH;
        const y = -o * 0.025 * shelfH - b.lift * 0.048 * shelfH;

        b.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateZ(${rotZ.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        b.el.style.zIndex = String(Math.round(100 - Math.abs(r) * 4));
        b.sp.style.setProperty('--shade', (o * 0.55).toFixed(3));
        b.cv.style.setProperty('--shade', ((1 - o) * 0.5).toFixed(3));
      }

      if (shelfOpenRing) {
        const ringScale = detailOpen ? 0 : smoothstep(Math.max(0, 1 - Math.abs(shelfT - shelfS) * 3));
        shelfOpenRing.style.transform = `translate(${(-0.5 * shelfD - 22).toFixed(1)}px, ${(0.36 * shelfH - 22).toFixed(1)}px) scale(${ringScale.toFixed(3)})`;
      }
    }

    // C. Ink-Blot Mask rAF loop
    if (inkRunning) {
      const elapsed = now - inkStartTime;
      if (elapsed >= 0) {
        let allDone = true;
        inkBlobs.forEach((blob, idx) => {
          const p = Math.max(0, Math.min(1, (elapsed - (inkDelays[idx] || 0)) / 1200));
          if (p < 1) allDone = false;
          const eased = 1 - Math.pow(1 - p, 3);
          blob.setAttribute('r', (eased * 520).toFixed(1));
        });
        if (allDone || elapsed > 2300) inkRunning = false;
      }
    }

    requestAnimationFrame(masterLoop);
  };

  requestAnimationFrame(masterLoop);

  /* ========================================================================
     6. SCROLL REVEAL + SEÇÃO TEA (@property + MASKED SWAP)
     ======================================================================== */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => revObs.observe(el));
  }

  const teaThemes = {
    comunicacao: { title: 'Comunicação e Interação Social', bg: '#f2f5fb', glow: '#cfe0ff', accent: '#062b8c', soft: '#eef4ff', border: '#cbd9f2', shadow: '#062b8c' },
    sensorial:   { title: 'Sensibilidade e Processamento Sensorial', bg: '#f0f8fd', glow: '#bae6fd', accent: '#0284c7', soft: '#e8f5fe', border: '#bae0f7', shadow: '#0284c7' },
    interesses:  { title: 'Interesses Específicos e Hiperfoco', bg: '#fdfbf1', glow: '#fef08a', accent: '#b45309', soft: '#fef9e3', border: '#f3e19c', shadow: '#b45309' },
    rotina:      { title: 'Rotina, Organização e Previsibilidade', bg: '#fdf4f4', glow: '#fecaca', accent: '#dc2626', soft: '#fef0f0', border: '#f5cbcb', shadow: '#dc2626' },
  };
  const dimOrder = ['comunicacao', 'sensorial', 'interesses', 'rotina'];
  const puzzleTiles = Array.from(document.querySelectorAll('.puzzle-tile'));
  const dimPanels = Array.from(document.querySelectorAll('.dim-panel'));
  const titleMask = document.getElementById('readout-title-mask');
  const teaCounter = document.getElementById('tea-counter');
  const teaPrev = document.getElementById('tea-prev');
  const teaNext = document.getElementById('tea-next');
  let teaIdx = 0;

  const setTeaDim = (nextIdx) => {
    const bounded = (nextIdx + dimOrder.length) % dimOrder.length;
    if (bounded === teaIdx) return;
    const dir = bounded > teaIdx ? 1 : -1;
    teaIdx = bounded;
    const key = dimOrder[teaIdx];
    const theme = teaThemes[key];

    const root = document.documentElement;
    root.style.setProperty('--tea-bg', theme.bg);
    root.style.setProperty('--tea-glow', theme.glow);
    root.style.setProperty('--tea-accent', theme.accent);
    root.style.setProperty('--tea-soft', theme.soft);
    root.style.setProperty('--tea-border', theme.border);
    root.style.setProperty('--tea-shadow', theme.shadow);

    if (teaCounter) teaCounter.textContent = `0${teaIdx + 1} / 0${dimOrder.length}`;
    puzzleTiles.forEach((t) => {
      const isC = t.getAttribute('data-dim') === key;
      t.classList.toggle('is-active', isC);
      t.setAttribute('aria-selected', String(isC));
    });

    if (titleMask) {
      const oldH = titleMask.querySelector('.readout-title-current');
      if (prefersReducedMotion || !hasWAAPI || !oldH) {
        if (oldH) oldH.textContent = theme.title;
      } else {
        oldH.classList.remove('readout-title-current');
        oldH.classList.add('readout-title-leaving');
        const nextH = document.createElement('h3');
        nextH.className = 'readout-title-current';
        nextH.textContent = theme.title;
        titleMask.appendChild(nextH);
        const outA = oldH.animate(
          [{ transform: 'translateY(0)' }, { transform: `translateY(${-dir * 108}%)` }],
          { duration: 460, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' }
        );
        outA.finished.then(() => oldH.remove()).catch(() => oldH.remove());
        nextH.animate(
          [{ transform: `translateY(${dir * 108}%)` }, { transform: 'translateY(0)' }],
          { duration: 540, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'both' }
        );
      }
    }

    dimPanels.forEach((p) => {
      const isC = p.id === `dim-${key}`;
      p.classList.toggle('is-active', isC);
      p.hidden = !isC;
      if (isC && !prefersReducedMotion && hasWAAPI) {
        p.animate(
          [{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'translateX(0)' }],
          { duration: 440, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
    });
  };

  puzzleTiles.forEach((t) => t.addEventListener('click', () => setTeaDim(Number(t.getAttribute('data-index')))));
  if (teaPrev) teaPrev.addEventListener('click', () => setTeaDim(teaIdx - 1));
  if (teaNext) teaNext.addEventListener('click', () => setTeaDim(teaIdx + 1));

  /* ========================================================================
     7. SANFONA EXCLUSIVA (FAQ)
     ======================================================================== */
  const faqTriggers = document.querySelectorAll('.accordion-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      const panel = item ? item.querySelector('.accordion-panel') : null;
      if (!item || !panel) return;
      const wasOpen = trigger.getAttribute('aria-expanded') === 'true';

      faqTriggers.forEach((ot) => {
        const oi = ot.closest('.accordion-item');
        const op = oi ? oi.querySelector('.accordion-panel') : null;
        const ic = ot.querySelector('.accordion-icon');
        ot.setAttribute('aria-expanded', 'false');
        if (oi) oi.classList.remove('is-open');
        if (op) op.classList.remove('is-open');
        if (ic) ic.textContent = '+';
      });

      if (!wasOpen) {
        const ic = trigger.querySelector('.accordion-icon');
        trigger.setAttribute('aria-expanded', 'true');
        item.classList.add('is-open');
        panel.classList.add('is-open');
        if (ic) ic.textContent = '−';
      }
    });
  });

  /* ========================================================================
     8. PIX COPY — VOO EM CURVA BÉZIER QUADRÁTICA + SQUISH (AERO DRIFT/NOCTURNE)
     ======================================================================== */
  const copyBtn = document.querySelector('.copy-btn');
  const copyFeedback = document.querySelector('.copy-feedback');
  const pixPill = document.getElementById('pix-status-pill');
  const pixBadge = document.getElementById('pix-status-badge');
  let pixCopyCount = 0;

  const bumpPixPill = () => {
    pixCopyCount += 1;
    if (pixBadge) {
      pixBadge.textContent = pixCopyCount > 1 ? `✓${pixCopyCount}` : '✓';
      if (!prefersReducedMotion && hasWAAPI) {
        pixBadge.animate(
          [
            { transform: pixCopyCount === 1 ? 'scale(0)' : 'scale(1)' },
            { transform: 'scale(1.38)', offset: 0.45 },
            { transform: 'scale(1)' },
          ],
          { duration: 450, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'forwards' }
        );
      } else {
        pixBadge.style.transform = 'scale(1)';
      }
    }
    if (pixPill && !prefersReducedMotion && hasWAAPI) {
      pixPill.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.18, 0.82)', offset: 0.28 },
          { transform: 'scale(0.93, 1.08)', offset: 0.6 },
          { transform: 'scale(1)' },
        ],
        { duration: 540, easing: 'ease-out' }
      );
    }
  };

  const flyPieceToPixPill = (sourceBtn) => {
    if (!pixPill || prefersReducedMotion || !hasWAAPI) {
      bumpPixPill();
      return;
    }
    const sRect = sourceBtn.getBoundingClientRect();
    const eRect = pixPill.getBoundingClientRect();
    const sx = sRect.left + sRect.width / 2 - 17;
    const sy = sRect.top + sRect.height / 2 - 17;
    const ex = eRect.left + eRect.width / 2 - 17;
    const ey = eRect.top + eRect.height / 2 - 17;
    const cx = (sx + ex) / 2 + (ex - sx) * 0.14;
    const cy = Math.min(sy, ey) - 135;

    const flyer = document.createElement('div');
    flyer.className = 'pix-flyer';
    flyer.innerHTML = '<svg viewBox="0 0 64 64" fill="currentColor"><path d="M22 10h8a5 5 0 1 1 10 0h8v12a5 5 0 1 1 0 10v12H38a5 5 0 1 0-10 0H18V32a5 5 0 1 0 0-10V10h4z"/></svg>';
    flyer.style.left = `${sx}px`;
    flyer.style.top = `${sy}px`;
    document.body.appendChild(flyer);

    const frames = [];
    const steps = 16;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const inv = 1 - t;
      const x = inv * inv * sx + 2 * inv * t * cx + t * t * ex - sx;
      const y = inv * inv * sy + 2 * inv * t * cy + t * t * ey - sy;
      const sc = 1.15 - 0.65 * t;
      const rot = -22 * t;
      const op = t > 0.9 ? 0 : 1;
      frames.push({
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(2)}) rotate(${rot.toFixed(1)}deg)`,
        opacity: op,
      });
    }

    const flight = flyer.animate(frames, { duration: 860, easing: 'cubic-bezier(0.45, 0, 0.35, 1)', fill: 'forwards' });
    flight.finished.then(() => {
      flyer.remove();
      bumpPixPill();
    }).catch(() => {
      flyer.remove();
      bumpPixPill();
    });
  };

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const value = copyBtn.getAttribute('data-copy');
      if (!value) return;
      flyPieceToPixPill(copyBtn);
      try {
        await navigator.clipboard.writeText(value);
        if (copyFeedback) copyFeedback.textContent = `Chave PIX copiada: ${value}`;
      } catch {
        if (copyFeedback) copyFeedback.textContent = `Chave PIX (CNPJ): ${value}`;
      }
    });
  }

  /* ========================================================================
     9. MENSAGEM APÓS 3 MINUTOS (DOAÇÃO E VISITA À SEDE)
     ======================================================================== */
  const toast = document.getElementById('aviso-doacao-visita');
  if (toast) {
    const INVITE_DELAY_MS = 3 * 60 * 1000;
    const STORAGE_KEY = 'a4_aviso_fechado';
    const isPreview = new URLSearchParams(window.location.search).get('preview-aviso') === '1';

    const showToast = () => {
      if (!isPreview && sessionStorage.getItem(STORAGE_KEY) === '1') return;
      toast.hidden = false;
      toast.setAttribute('aria-hidden', 'false');
      requestAnimationFrame(() => toast.classList.add('is-open'));
    };

    const closeToast = () => {
      toast.classList.remove('is-open');
      toast.setAttribute('aria-hidden', 'true');
      sessionStorage.setItem(STORAGE_KEY, '1');
      setTimeout(() => { toast.hidden = true; }, 350);
    };

    const closeBtn = toast.querySelector('.toast-close');
    if (closeBtn) closeBtn.addEventListener('click', closeToast);
    toast.querySelectorAll('.toast-link').forEach((l) => l.addEventListener('click', closeToast));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toast.classList.contains('is-open')) closeToast();
    });

    if (isPreview) showToast();
    else setTimeout(showToast, INVITE_DELAY_MS);
  }
});
