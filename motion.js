(() => {
  const DURATION = 18.0;
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const seg = (t, start, dur) => clamp01((t - start) / dur);
  const lerp = (a, b, p) => a + (b - a) * p;
  const smoothstep = (x) => {
    const t = clamp01(x);
    return t * t * (3 - 2 * t);
  };

  // Expressive easings (varied deliberately per beat)
  const easeOutExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
  const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
  const easeInCubic = (x) => x * x * x;
  const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const easeOutBack = (x) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  // Helper to show/hide scenes cleanly
  const setScene = (el, opacity, extraTransform = '') => {
    if (!el) return;
    const vis = opacity > 0.002;
    el.style.opacity = vis ? opacity.toFixed(4) : '0';
    el.style.visibility = vis ? 'visible' : 'hidden';
    if (extraTransform) el.style.transform = extraTransform;
    else el.style.transform = '';
  };

  // DOM refs
  const $ = (id) => document.getElementById(id);
  const beat1 = $('beat-1');
  const beat2 = $('beat-2');
  const beat3 = $('beat-3');
  const beat4 = $('beat-4');
  const beat5 = $('beat-5');
  const beat6 = $('beat-6');

  const hudTop = $('frame-hud-top');
  const hudBottom = $('frame-hud-bottom');
  const hudSceneLabel = $('hud-scene-label');
  const hudTimecode = $('hud-timecode');
  const hudProgress = $('hud-progress-fill');

  // Beat 1 refs
  const b1PuzzleBg = $('b1-puzzle-bg');
  const b1Chars = Array.from(document.querySelectorAll('.b1-ch'));
  const b1LogoCard = $('b1-logo-card');
  const b1Ghost1 = $('b1-ghost-1');
  const b1Ghost2 = $('b1-ghost-2');
  const b1Ghost3 = $('b1-ghost-3');
  const b1Shadow = $('b1-floor-shadow');
  const b1Hex = $('b1-hex-corner');
  const b1Lines = Array.from(document.querySelectorAll('.b1-line-inner'));
  const b1Script = $('b1-script');

  // Beat 2 refs
  const b2Ghost = $('b2-ghost');
  const b2PhotoWrap = $('b2-photo-wrap');
  const b2PhotoImg = $('b2-photo-img');
  const b2PaperCard = $('b2-paper-card');
  const b2Rule = $('b2-rule');
  const b2YearCount = $('b2-year-count');
  const b2Stats = Array.from(document.querySelectorAll('.b2-stat'));
  const blindBars = Array.from(document.querySelectorAll('.blind-bar'));

  // Beat 3 refs
  const b3Glow = $('b3-ambient-glow');
  const b3Head = $('b3-head');
  const b3Cards = [$('b3-c1'), $('b3-c2'), $('b3-c3'), $('b3-c4')];
  const b3Readout = $('b3-readout');
  const b3ReadoutTag = $('b3-readout-tag');
  const b3ReadoutText = $('b3-readout-text');
  const b3PhotoStrip = $('b3-photo-strip');
  const b3PhotoImg = $('b3-photo-img');

  const teaSteps = [
    {
      tag: '01 · COMUNICAÇÃO E INTERAÇÃO',
      text: 'Fala, gestos, escrita ou pranchas visuais: toda forma de se expressar é válida.',
      accent: '#062b8c',
      glow: 'radial-gradient(70% 45% at 50% 35%, rgba(6, 43, 140, 0.24) 0%, transparent 72%)',
    },
    {
      tag: '02 · PROCESSAMENTO SENSORIAL',
      text: 'Sons, luzes e texturas podem ser sentidos com mais intensidade — acolha o ritmo.',
      accent: '#0284c7',
      glow: 'radial-gradient(70% 45% at 50% 35%, rgba(2, 132, 199, 0.26) 0%, transparent 72%)',
    },
    {
      tag: '03 · INTERESSES E HIPERFOCO',
      text: 'Paixões profundas são pontes poderosas de aprendizagem, autoestima e vínculo.',
      accent: '#ca8a04',
      glow: 'radial-gradient(70% 45% at 50% 35%, rgba(234, 179, 8, 0.30) 0%, transparent 72%)',
    },
    {
      tag: '04 · ROTINA E PREVISIBILIDADE',
      text: 'Avisar antes e usar apoios visuais traz segurança e reduz a ansiedade.',
      accent: '#dc2626',
      glow: 'radial-gradient(70% 45% at 50% 35%, rgba(220, 38, 38, 0.24) 0%, transparent 72%)',
    },
  ];

  // Beat 4 refs (Leon Vasari 3D Shelf + Ink-Blot Mask)
  const b4Ghost = $('b4-ghost');
  const b4Head = $('b4-head');
  const b4ShelfStage = $('b4-shelf-stage');
  const b4CapTitle = $('b4-cap-title');
  const b4CapSub = $('b4-cap-sub');
  const b4InkBlobs = Array.from(document.querySelectorAll('.m-ink-blob'));
  const b4InkDelays = [0, 0.09, 0.17, 0.24, 0.30, 0.36, 0.14];

  const shelfData = [
    {
      num: '01', title: 'Quebra-Cabeça A4', sub: 'SÍMBOLO OFICIAL · IDENTIDADE',
      bg: 'linear-gradient(155deg, #1549cf 0%, #062b8c 55%, #041952 100%)', color: '#fff',
      svg: '<path d="M22 10h8a5 5 0 1 1 10 0h8v12a5 5 0 1 1 0 10v12H38a5 5 0 1 0-10 0H18V32a5 5 0 1 0 0-10V10h4z" fill="#fff"/><circle cx="24" cy="24" r="4" fill="#38BDF8"/><circle cx="40" cy="24" r="4" fill="#FACC15"/><circle cx="32" cy="38" r="4" fill="#EF4444"/>',
    },
    {
      num: '02', title: 'Infinito Colorido', sub: 'NEURODIVERSIDADE · ESPECTRO',
      bg: 'linear-gradient(155deg, #0ea5e9 0%, #0284c7 55%, #075985 100%)', color: '#fff',
      svg: '<path d="M18 40c-6 0-10-4-10-9s4-9 10-9c7 0 11 9 11 9s4 9 11 9c6 0 10-4 10-9s-4-9-10-9c-7 0-11 9-11 9s-4 9-11 9z" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    },
    {
      num: '03', title: 'Cordão de Girassol', sub: 'LEI 14.624/2023 · DEFICIÊNCIAS OCULTAS',
      bg: 'linear-gradient(155deg, #fde047 0%, #eab308 55%, #ca8a04 100%)', color: '#041952',
      svg: '<circle cx="32" cy="32" r="22" fill="#FEF08A"/><circle cx="32" cy="32" r="14" fill="#FACC15"/><circle cx="32" cy="32" r="7" fill="#78350F"/>',
    },
    {
      num: '04', title: 'Lei Berenice Piana', sub: 'LEI Nº 12.764/2012 · MARCO LEGAL',
      bg: 'linear-gradient(155deg, #ef4444 0%, #dc2626 55%, #991b1b 100%)', color: '#fff',
      svg: '<path d="M32 10l20 8v14c0 12-8.5 20.5-20 24-11.5-3.5-20-12-20-24V18l20-8z" fill="none" stroke="#fff" stroke-width="4"/><path d="M23 32l6 6 12-13" fill="none" stroke="#FACC15" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
    },
    {
      num: '05', title: 'Carteira CIPTEA', sub: 'LEI ROMEO MION · PRIORIDADE',
      bg: 'linear-gradient(155deg, #0ea5e9 0%, #0369a1 55%, #082f49 100%)', color: '#fff',
      svg: '<rect x="10" y="16" width="44" height="32" rx="5" fill="none" stroke="#fff" stroke-width="4"/><circle cx="23" cy="30" r="5" fill="#FACC15"/><path d="M33 27h13M33 35h9" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>',
    },
    {
      num: '06', title: 'Abril Azul', sub: '2 DE ABRIL · CONSCIENTIZAÇÃO',
      bg: 'linear-gradient(155deg, #1549cf 0%, #062b8c 55%, #041952 100%)', color: '#fff',
      svg: '<path d="M32 52s-16-9.5-20.5-18.5C7.5 25.5 12 16 20.5 16c4.8 0 8.7 2.5 11.5 6.2C34.8 18.5 38.7 16 43.5 16 52 16 56.5 25.5 52.5 33.5 48 42.5 32 52 32 52z" fill="#38BDF8"/>',
    },
  ];

  // Build 18 3D boxes (3 copies of 6) for seamless infinite shelf
  const shelfN = shelfData.length;
  const shelfTotal = shelfN * 3;
  const b4Boxes = [];
  if (b4ShelfStage) {
    for (let v = 0; v < shelfTotal; v += 1) {
      const vol = shelfData[v % shelfN];
      const box = document.createElement('div');
      box.className = 'b4-box';
      box.innerHTML = `
        <div class="b4-face b4-sp" style="background:${vol.bg};color:${vol.color}">
          <span style="font-size:20px;font-weight:900">${vol.num}</span>
          <span class="b4-sp-title">${vol.title}</span>
          <span style="font-size:15px;font-weight:800;border:2px solid currentColor;padding:2px 6px;border-radius:4px">A4</span>
        </div>
        <div class="b4-face b4-cv" style="background:${vol.bg};color:${vol.color}">
          <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:800;letter-spacing:0.1em"><span>A4 · AREIA</span><span>${vol.num}</span></div>
          <svg viewBox="0 0 64 64">${vol.svg}</svg>
          <div><strong>${vol.title}</strong><span>${vol.sub}</span></div>
        </div>
      `;
      b4ShelfStage.appendChild(box);
      b4Boxes.push({
        v,
        el: box,
        sp: box.querySelector('.b4-sp'),
        cv: box.querySelector('.b4-cv'),
      });
    }
  }

  // Beat 5 refs
  const b5PhotoImg = $('b5-photo-img');
  const b5Title = $('b5-title');
  const b5Items = [$('b5-i1'), $('b5-i2'), $('b5-i3')];

  // Beat 6 refs
  const b6Ribbon = $('b6-ribbon');
  const b6Logo = $('b6-logo');
  const b6Tagline = $('b6-tagline');
  const b6Sub = $('b6-sub');
  const b6PixCard = $('b6-pix-card');
  const b6CtaPill = $('b6-cta-pill');
  const b6CheckBadge = $('b6-check-badge');
  const b6Flyer = $('b6-flyer');
  const b6FooterUrl = $('b6-footer-url');

  // ========================================================================
  // DETERMINISTIC MASTER SEEK FUNCTION: window.seekMotion(t)
  // ========================================================================
  function seekMotion(rawT) {
    const t = Math.max(0, Math.min(DURATION, rawT));

    // Global HUD & progress
    if (hudProgress) hudProgress.style.transform = `scaleX(${(t / DURATION).toFixed(4)})`;
    if (hudTimecode) {
      const s = t.toFixed(1).padStart(4, '0');
      hudTimecode.textContent = `${s}s / 18.0s`;
    }

    const lightHud = (t >= 6.2 && t < 13.2);
    const hudColor = lightHud ? '#062b8c' : '#ffffff';
    if (hudTop) hudTop.style.color = hudColor;
    if (hudBottom) hudBottom.style.color = lightHud ? '#334155' : '#cbd5e1';

    if (hudSceneLabel) {
      if (t < 3.2) hudSceneLabel.textContent = '01 / 06 · A4 AREIA';
      else if (t < 6.2) hudSceneLabel.textContent = '02 / 06 · QUEM SOMOS';
      else if (t < 10.0) hudSceneLabel.textContent = '03 / 06 · ESPECTRO TEA';
      else if (t < 13.2) hudSceneLabel.textContent = '04 / 06 · ACERVO 3D';
      else if (t < 15.4) hudSceneLabel.textContent = '05 / 06 · ATUAÇÃO AREIA/PB';
      else hudSceneLabel.textContent = '06 / 06 · EU APOIO ESSA IDEIA';
    }

    // ----------------------------------------------------------------------
    // BEAT 1 (0.0s – 3.45s): Aero Drift Opening + Nocturne Ghost Whip-Pan Out
    // ----------------------------------------------------------------------
    if (t <= 3.55) {
      const exitP = easeInCubic(seg(t, 2.95, 0.45));
      const b1Op = 1 - smoothstep(seg(t, 3.15, 0.3));
      setScene(beat1, b1Op);

      // Slow ambient drift on puzzle texture
      if (b1PuzzleBg) {
        b1PuzzleBg.style.transform = `translate3d(${(-t * 14).toFixed(1)}px, ${(t * 9).toFixed(1)}px, 0)`;
      }

      // Per-letter masked rise (Aero Drift)
      b1Chars.forEach((ch, idx) => {
        const pIn = easeOutExpo(seg(t, 0.08 + idx * 0.035, 0.72));
        const yIn = lerp(115, 0, pIn);
        const xOut = -exitP * 260;
        ch.style.transform = `translate3d(${xOut.toFixed(1)}px, ${yIn.toFixed(1)}%, 0)`;
      });

      // Logo drop-and-settle + float + Nocturne ghost whip-pan out
      if (b1LogoCard) {
        const dropP = seg(t, 0.18, 1.05);
        let ly = 0;
        let lScale = 1;
        let lRot = 0;
        let lOp = 1;
        if (dropP < 1) {
          const e = easeOutBack(dropP);
          ly = lerp(-240, 0, e);
          lScale = lerp(0.84, 1, e);
          lRot = lerp(-8, 0, easeOutCubic(dropP));
          lOp = clamp01(dropP * 2.8);
        } else {
          const bob = Math.sin((t - 1.23) * Math.PI * 1.3);
          ly = bob * -14;
          lRot = bob * 1.4;
        }
        const lx = -exitP * 1180;
        const exitRot = -exitP * 16;
        b1LogoCard.style.opacity = lOp.toFixed(3);
        b1LogoCard.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) scale(${lScale.toFixed(3)}) rotate(${(lRot + exitRot).toFixed(2)}deg)`;

        // 3 Nocturne Ghost Trails during whip-pan exit
        const ghosts = [b1Ghost1, b1Ghost2, b1Ghost3];
        ghosts.forEach((g, gi) => {
          if (!g) return;
          if (exitP > 0.02 && exitP < 0.98) {
            const trailLag = (gi + 1) * 140 * exitP;
            const gOp = (0.42 - gi * 0.12) * Math.sin(exitP * Math.PI);
            g.style.opacity = gOp.toFixed(3);
            g.style.transform = `translate3d(${(lx + trailLag).toFixed(1)}px, ${ly.toFixed(1)}px, 0) rotate(${(lRot + exitRot * 0.85).toFixed(2)}deg)`;
          } else {
            g.style.opacity = '0';
          }
        });

        if (b1Shadow) {
          const shP = easeOutCubic(seg(t, 0.35, 0.8));
          const bobS = dropP >= 1 ? 1 + Math.sin((t - 1.23) * Math.PI * 1.3) * 0.08 : 1;
          b1Shadow.style.opacity = (shP * (1 - exitP)).toFixed(3);
          b1Shadow.style.transform = `scale(${(lerp(0.45, 1, shP) * bobS).toFixed(3)}, 1)`;
        }
      }

      if (b1Hex) {
        const hp = easeOutBack(seg(t, 0.45, 0.55));
        b1Hex.style.opacity = clamp01(seg(t, 0.45, 0.25) * (1 - exitP)).toFixed(3);
        b1Hex.style.transform = `translate3d(${lerp(90, 0, hp).toFixed(1)}px, 0, 0) scale(${lerp(0.8, 1, hp).toFixed(3)})`;
      }

      b1Lines.forEach((line, idx) => {
        const lp = easeOutExpo(seg(t, 0.55 + idx * 0.14, 0.65));
        line.style.transform = `translate3d(${(-exitP * 480).toFixed(1)}px, ${lerp(115, 0, lp).toFixed(1)}%, 0)`;
      });

      if (b1Script) {
        const sp = easeOutCubic(seg(t, 1.05, 0.55));
        b1Script.style.opacity = (sp * (1 - exitP)).toFixed(3);
        b1Script.style.transform = `translate3d(${(-exitP * 540).toFixed(1)}px, ${lerp(28, 0, sp).toFixed(1)}px, 0)`;
      }
    } else {
      setScene(beat1, 0);
    }

    // ----------------------------------------------------------------------
    // BEAT 2 (3.05s – 6.45s): Quem Somos + Real Photo Tilt + 4-Color Blinds
    // ----------------------------------------------------------------------
    if (t >= 3.0 && t <= 6.55) {
      const inOp = smoothstep(seg(t, 3.05, 0.32));
      const outOp = 1 - smoothstep(seg(t, 6.22, 0.18));
      setScene(beat2, inOp * outOp);

      const dt2 = Math.max(0, t - 3.1);
      if (b2Ghost) {
        b2Ghost.style.transform = `translate3d(${(-dt2 * 48).toFixed(1)}px, 0, 0)`;
      }

      if (b2PhotoWrap) {
        const pPhoto = easeOutExpo(seg(t, 3.15, 0.78));
        const rotY = lerp(-10, 2, clamp01(dt2 / 3.0));
        b2PhotoWrap.style.opacity = clamp01(pPhoto * 1.4).toFixed(3);
        b2PhotoWrap.style.transform = `perspective(1400px) translate3d(${lerp(220, 0, pPhoto).toFixed(1)}px, 0, 0) rotateY(${rotY.toFixed(2)}deg)`;
      }

      if (b2PhotoImg) {
        const kb = lerp(1.0, 1.08, clamp01(dt2 / 3.2));
        b2PhotoImg.style.transform = `scale(${kb.toFixed(4)})`;
      }

      if (b2PaperCard) {
        const pCard = easeOutExpo(seg(t, 3.35, 0.72));
        b2PaperCard.style.opacity = clamp01(pCard * 1.5).toFixed(3);
        b2PaperCard.style.transform = `translate3d(0, ${lerp(140, 0, pCard).toFixed(1)}px, 0)`;
      }

      if (b2Rule) {
        const pRule = easeOutExpo(seg(t, 3.85, 0.7));
        b2Rule.style.transform = `scaleX(${pRule.toFixed(4)})`;
      }

      if (b2YearCount) {
        const py = easeOutCubic(seg(t, 3.85, 0.85));
        b2YearCount.textContent = String(Math.round(lerp(2010, 2019, py)));
      }

      b2Stats.forEach((st, idx) => {
        const ps = easeOutBack(seg(t, 3.95 + idx * 0.12, 0.55));
        st.style.opacity = clamp01(seg(t, 3.95 + idx * 0.12, 0.25)).toFixed(3);
        st.style.transform = `translate3d(0, ${lerp(36, 0, ps).toFixed(1)}px, 0)`;
      });
    } else {
      setScene(beat2, 0);
    }

    // 4-Color Spectrum Blinds Wipe between Beat 2 and Beat 3 (5.92s – 6.62s)
    blindBars.forEach((bar, idx) => {
      const startUp = 5.92 + idx * 0.045;
      const startDown = 6.26 + idx * 0.045;
      if (t >= startUp && t <= startDown + 0.32) {
        if (t < startDown) {
          const p = easeInOutCubic(seg(t, startUp, 0.28));
          bar.style.transformOrigin = 'bottom center';
          bar.style.transform = `scaleY(${p.toFixed(4)})`;
        } else {
          const p = 1 - easeInOutCubic(seg(t, startDown, 0.28));
          bar.style.transformOrigin = 'top center';
          bar.style.transform = `scaleY(${p.toFixed(4)})`;
        }
      } else {
        bar.style.transform = 'scaleY(0)';
      }
    });

    // ----------------------------------------------------------------------
    // BEAT 3 (6.2s – 10.2s): 4 Sculpted 3D Puzzle Cards + Live Spectrum Cycle
    // ----------------------------------------------------------------------
    if (t >= 6.18 && t <= 10.25) {
      const inOp = smoothstep(seg(t, 6.2, 0.25));
      const exitZoomP = easeInCubic(seg(t, 9.85, 0.35));
      const outOp = 1 - smoothstep(seg(t, 9.92, 0.28));
      const zoomScale = lerp(1, 1.16, exitZoomP);
      setScene(beat3, inOp * outOp, `scale(${zoomScale.toFixed(4)})`);

      if (b3Head) {
        const ph = easeOutExpo(seg(t, 6.32, 0.55));
        b3Head.style.opacity = clamp01(ph * 1.4).toFixed(3);
        b3Head.style.transform = `translate3d(0, ${lerp(56, 0, ph).toFixed(1)}px, 0)`;
      }

      // Active card cycles across the 4 dimensions: 0 (6.4–7.4), 1 (7.4–8.25), 2 (8.25–9.1), 3 (9.1–10.2)
      let activeCardIdx = 0;
      if (t >= 9.1) activeCardIdx = 3;
      else if (t >= 8.25) activeCardIdx = 2;
      else if (t >= 7.4) activeCardIdx = 1;

      const stepStarts = [6.45, 7.4, 8.25, 9.1];
      const stepLocalP = easeOutExpo(seg(t, stepStarts[activeCardIdx], 0.38));

      const cardEntryDirs = [
        [-140, -60],
        [140, -60],
        [-140, 60],
        [140, 60],
      ];

      b3Cards.forEach((card, idx) => {
        if (!card) return;
        const pIn = easeOutBack(seg(t, 6.45 + idx * 0.1, 0.52));
        const dx = lerp(cardEntryDirs[idx][0], 0, pIn);
        const dy = lerp(cardEntryDirs[idx][1], 0, pIn);
        const isAct = idx === activeCardIdx && t >= 6.85;
        const liftY = isAct ? -14 * stepLocalP : 0;
        const sc = isAct ? 1 + 0.045 * stepLocalP : (t >= 6.85 ? 0.97 : 1);
        const rotY = isAct ? Math.sin(stepLocalP * Math.PI) * (idx % 2 === 0 ? 7 : -7) : 0;

        card.style.opacity = clamp01(seg(t, 6.45 + idx * 0.1, 0.22)).toFixed(3);
        card.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy + liftY).toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotateY(${rotY.toFixed(2)}deg)`;
      });

      const curStep = teaSteps[activeCardIdx];
      if (b3Glow) b3Glow.style.background = curStep.glow;
      if (b3Readout) {
        const pr = easeOutExpo(seg(t, 6.72, 0.5));
        b3Readout.style.opacity = clamp01(pr * 1.4).toFixed(3);
        b3Readout.style.borderLeftColor = curStep.accent;
        b3Readout.style.transform = `translate3d(0, ${lerp(60, 0, pr).toFixed(1)}px, 0)`;
      }
      if (b3ReadoutTag) {
        b3ReadoutTag.style.color = curStep.accent;
        b3ReadoutTag.textContent = curStep.tag;
      }
      if (b3ReadoutText) {
        b3ReadoutText.textContent = curStep.text;
        b3ReadoutText.style.transform = `translate3d(${lerp(28, 0, stepLocalP).toFixed(1)}px, 0, 0)`;
      }

      if (b3PhotoStrip) {
        const pp = easeOutExpo(seg(t, 6.85, 0.6));
        b3PhotoStrip.style.opacity = clamp01(pp * 1.4).toFixed(3);
        b3PhotoStrip.style.transform = `translate3d(0, ${lerp(80, 0, pp).toFixed(1)}px, 0)`;
      }
      if (b3PhotoImg) {
        const kb3 = lerp(1.0, 1.07, seg(t, 6.3, 3.8));
        b3PhotoImg.style.transform = `scale(${kb3.toFixed(4)})`;
      }
    } else {
      setScene(beat3, 0);
    }

    // ----------------------------------------------------------------------
    // BEAT 4 (9.95s – 13.45s): Leon Vasari 3D Shelf + 7-Blob SVG Ink-Blot
    // ----------------------------------------------------------------------
    if (t >= 9.95 && t <= 13.5) {
      const inOp = smoothstep(seg(t, 9.98, 0.28));
      const outOp = 1 - smoothstep(seg(t, 13.15, 0.3));
      setScene(beat4, inOp * outOp);

      const dt4 = Math.max(0, t - 10.0);
      if (b4Ghost) {
        b4Ghost.style.transform = `translate3d(${lerp(40, -180, clamp01(dt4 / 3.4)).toFixed(1)}px, 0, 0)`;
      }
      if (b4Head) {
        const ph = easeOutExpo(seg(t, 10.05, 0.5));
        b4Head.style.opacity = clamp01(ph * 1.4).toFixed(3);
        b4Head.style.transform = `translate3d(0, ${lerp(48, 0, ph).toFixed(1)}px, 0)`;
      }

      // Deterministic 3D Shelf glide: glides from index 0 → 3.0 smoothly across Beat 4
      const glide = easeInOutCubic(seg(t, 10.2, 2.75));
      const s = shelfN + glide * 3.0;
      const ws = 90;
      const d = 300;
      const gap = 16;
      const H = 500;

      b4Boxes.forEach((b) => {
        let r = ((b.v - s) % shelfTotal + shelfTotal) % shelfTotal;
        if (r > shelfTotal / 2) r -= shelfTotal;

        const B = Math.abs(r) < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5;
        const x = r * (ws + gap) + (d - ws + 1.6 * gap) * B;

        if (Math.abs(x) > 840) {
          b.el.style.visibility = 'hidden';
          return;
        }
        b.el.style.visibility = 'visible';

        const o = smoothstep(Math.max(0, 1 - Math.abs(r)));
        const rotY = -90 * o + Math.sin(dt4 * 2.1) * 5 * o;
        const rotZ = -4.5 * o;
        const z = o * 0.22 * H;
        const y = -o * 0.03 * H;

        b.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateZ(${rotZ.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        b.el.style.zIndex = String(Math.round(100 - Math.abs(r) * 4));
        b.sp.style.setProperty('--shade', (o * 0.55).toFixed(3));
        b.cv.style.setProperty('--shade', ((1 - o) * 0.5).toFixed(3));
      });

      const activeVol = shelfData[((Math.round(s) % shelfN) + shelfN) % shelfN];
      if (b4CapTitle) b4CapTitle.textContent = activeVol.title;
      if (b4CapSub) b4CapSub.textContent = activeVol.sub;

      // 7-blob SVG Ink-Blot Mask blooming from 11.15s to 12.65s
      b4InkBlobs.forEach((blob, idx) => {
        const p = easeOutCubic(seg(t, 11.15 + b4InkDelays[idx], 0.95));
        blob.setAttribute('r', (p * 420).toFixed(1));
      });
    } else {
      setScene(beat4, 0);
    }

    // ----------------------------------------------------------------------
    // BEAT 5 (13.15s – 15.65s): Atuação em Areia/PB + Circle Iris Reveal
    // ----------------------------------------------------------------------
    if (t >= 13.15 && t <= 15.7) {
      const irisP = easeOutExpo(seg(t, 13.15, 0.55));
      const exitUpP = easeInCubic(seg(t, 15.28, 0.35));
      const outOp = 1 - smoothstep(seg(t, 15.38, 0.26));
      setScene(beat5, outOp, `translate3d(0, ${(-exitUpP * 240).toFixed(1)}px, 0)`);
      if (beat5) {
        beat5.style.clipPath = irisP < 0.995 ? `circle(${(irisP * 140).toFixed(1)}% at 50% 50%)` : 'none';
      }

      if (b5PhotoImg) {
        const kb5 = lerp(1.02, 1.12, seg(t, 13.15, 2.4));
        b5PhotoImg.style.transform = `scale(${kb5.toFixed(4)}) translate3d(0, ${lerp(0, -24, seg(t, 13.15, 2.4)).toFixed(1)}px, 0)`;
      }

      if (b5Title) {
        const pt = easeOutExpo(seg(t, 13.35, 0.5));
        b5Title.style.opacity = clamp01(pt * 1.4).toFixed(3);
        b5Title.style.transform = `translate3d(0, ${lerp(64, 0, pt).toFixed(1)}px, 0)`;
      }

      b5Items.forEach((item, idx) => {
        if (!item) return;
        const pi = easeOutExpo(seg(t, 13.55 + idx * 0.16, 0.5));
        const fromX = idx % 2 === 0 ? -180 : 180;
        item.style.opacity = clamp01(pi * 1.5).toFixed(3);
        item.style.transform = `translate3d(${lerp(fromX, 0, pi).toFixed(1)}px, 0, 0)`;
      });
    } else {
      setScene(beat5, 0);
    }

    // ----------------------------------------------------------------------
    // BEAT 6 (15.35s – 18.0s): Finale "Eu Apoio essa ideia!" + Bézier PIX Flight
    // ----------------------------------------------------------------------
    if (t >= 15.35) {
      const inOp = smoothstep(seg(t, 15.35, 0.3));
      const inY = lerp(180, 0, easeOutExpo(seg(t, 15.35, 0.55)));
      setScene(beat6, inOp, `translate3d(0, ${inY.toFixed(1)}px, 0)`);

      if (b6Ribbon) {
        b6Ribbon.style.transform = `scaleX(${easeOutExpo(seg(t, 15.48, 0.55)).toFixed(4)})`;
      }

      if (b6Logo) {
        const pl = easeOutBack(seg(t, 15.48, 0.62));
        const bob6 = t > 16.1 ? Math.sin((t - 16.1) * Math.PI * 1.4) * -10 : 0;
        b6Logo.style.opacity = clamp01(seg(t, 15.48, 0.25)).toFixed(3);
        b6Logo.style.transform = `translate3d(0, ${(lerp(-80, 0, pl) + bob6).toFixed(1)}px, 0) scale(${lerp(0.75, 1, pl).toFixed(3)})`;
      }

      if (b6Tagline) {
        const pt = easeOutExpo(seg(t, 15.72, 0.5));
        b6Tagline.style.opacity = clamp01(pt * 1.4).toFixed(3);
        b6Tagline.style.transform = `translate3d(0, ${lerp(42, 0, pt).toFixed(1)}px, 0)`;
      }

      if (b6Sub) {
        const ps = easeOutCubic(seg(t, 15.88, 0.48));
        b6Sub.style.opacity = ps.toFixed(3);
        b6Sub.style.transform = `translate3d(0, ${lerp(28, 0, ps).toFixed(1)}px, 0)`;
      }

      if (b6PixCard) {
        const pc = easeOutExpo(seg(t, 15.96, 0.54));
        b6PixCard.style.opacity = clamp01(pc * 1.4).toFixed(3);
        b6PixCard.style.transform = `translate3d(0, ${lerp(90, 0, pc).toFixed(1)}px, 0)`;
      }

      // Quadratic Bézier Flying Puzzle Piece (16.45s – 17.15s) → Pill Squish (17.15s – 17.65s)
      const flyP = seg(t, 16.45, 0.7);
      if (b6Flyer) {
        if (flyP > 0 && flyP < 0.98) {
          const et = easeInOutCubic(flyP);
          const sx = 500;
          const sy = 1090;
          const cx = 890;
          const cy = 1140;
          const ex = 690;
          const ey = 1390;
          const inv = 1 - et;
          const fx = inv * inv * sx + 2 * inv * et * cx + et * et * ex;
          const fy = inv * inv * sy + 2 * inv * et * cy + et * et * ey;
          const fsc = 1.25 - 0.6 * et;
          const frot = -28 * et;
          const fop = flyP > 0.88 ? (1 - flyP) / 0.12 : 1;
          b6Flyer.style.opacity = fop.toFixed(3);
          b6Flyer.style.transform = `translate3d(${fx.toFixed(1)}px, ${fy.toFixed(1)}px, 0) scale(${fsc.toFixed(3)}) rotate(${frot.toFixed(1)}deg)`;
        } else {
          b6Flyer.style.opacity = '0';
        }
      }

      if (b6CtaPill) {
        const ppIn = easeOutBack(seg(t, 16.12, 0.48));
        let sx = 1;
        let sy = 1;
        const sqP = seg(t, 17.13, 0.48);
        if (sqP > 0 && sqP < 1) {
          if (sqP < 0.3) {
            const k = sqP / 0.3;
            sx = lerp(1, 1.18, k);
            sy = lerp(1, 0.82, k);
          } else if (sqP < 0.65) {
            const k = (sqP - 0.3) / 0.35;
            sx = lerp(1.18, 0.94, k);
            sy = lerp(0.82, 1.07, k);
          } else {
            const k = (sqP - 0.65) / 0.35;
            sx = lerp(0.94, 1, k);
            sy = lerp(1.07, 1, k);
          }
        }
        b6CtaPill.style.opacity = clamp01(seg(t, 16.12, 0.24)).toFixed(3);
        b6CtaPill.style.transform = `translateX(-50%) translateY(${lerp(48, 0, ppIn).toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      }

      if (b6CheckBadge) {
        const bp = easeOutBack(seg(t, 17.13, 0.42));
        b6CheckBadge.style.transform = `scale(${bp.toFixed(3)})`;
      }

      if (b6FooterUrl) {
        b6FooterUrl.style.opacity = easeOutCubic(seg(t, 16.3, 0.45)).toFixed(3);
      }
    } else {
      setScene(beat6, 0);
    }
  }

  // Expose deterministic seek hook + HyperFrames-compatible registry
  window.seekMotion = seekMotion;
  window.__timelines = window.__timelines || {};
  window.__timelines['a4-motion'] = {
    duration: () => DURATION,
    seek: (sec) => seekMotion(sec),
    time: (sec) => (sec === undefined ? currentTime : seekMotion(sec)),
  };

  // ========================================================================
  // STUDIO INTERACTIVE PLAYER vs RENDER MODE (?render=1)
  // ========================================================================
  const params = new URLSearchParams(window.location.search);
  const isRenderMode = params.get('render') === '1';
  const startAtParam = parseFloat(params.get('t'));

  const rootEl = $('motion-root');
  const scalerEl = $('stage-scaler');
  const playBtn = $('hud-play');
  const restartBtn = $('hud-restart');
  const scrubInput = $('hud-scrub');
  const hudTime = $('hud-time');
  const scenePills = Array.from(document.querySelectorAll('.scene-pill'));

  let currentTime = Number.isFinite(startAtParam) ? clamp01(startAtParam / DURATION) * DURATION : 0;
  let playing = !isRenderMode && !Number.isFinite(startAtParam);
  let lastTick = performance.now();

  if (isRenderMode) {
    document.body.classList.add('render-mode');
    if (rootEl) rootEl.style.transform = 'none';
    seekMotion(currentTime);
    return;
  }

  const fitStudioStage = () => {
    if (!rootEl || !scalerEl) return;
    const availW = window.innerWidth - 32;
    const availH = window.innerHeight - 148;
    const scale = Math.min(availW / 1080, availH / 1920, 0.46);
    scalerEl.style.width = `${Math.round(1080 * scale)}px`;
    scalerEl.style.height = `${Math.round(1920 * scale)}px`;
    rootEl.style.transform = `scale(${scale.toFixed(5)})`;
  };

  fitStudioStage();
  window.addEventListener('resize', fitStudioStage);

  const syncHud = () => {
    if (scrubInput) scrubInput.value = currentTime.toFixed(2);
    if (hudTime) hudTime.textContent = `${currentTime.toFixed(1)}s / ${DURATION.toFixed(1)}s`;
    if (playBtn) playBtn.textContent = playing ? 'Pausar' : 'Reproduzir';

    const cutStarts = [0, 3.2, 6.3, 10.0, 13.2, 15.4];
    let activeIdx = 0;
    for (let i = 0; i < cutStarts.length; i += 1) {
      if (currentTime >= cutStarts[i]) activeIdx = i;
    }
    scenePills.forEach((p, idx) => p.classList.toggle('is-active', idx === activeIdx));
  };

  seekMotion(currentTime);
  syncHud();

  const playerLoop = (now) => {
    const dt = Math.min(0.05, (now - lastTick) / 1000);
    lastTick = now;

    if (playing) {
      currentTime += dt;
      if (currentTime >= DURATION) currentTime = 0;
      seekMotion(currentTime);
      syncHud();
    }
    requestAnimationFrame(playerLoop);
  };
  requestAnimationFrame(playerLoop);

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      playing = !playing;
      lastTick = performance.now();
      syncHud();
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      currentTime = 0;
      playing = true;
      lastTick = performance.now();
      seekMotion(0);
      syncHud();
    });
  }

  if (scrubInput) {
    scrubInput.addEventListener('input', () => {
      playing = false;
      currentTime = parseFloat(scrubInput.value) || 0;
      seekMotion(currentTime);
      syncHud();
    });
  }

  scenePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      currentTime = parseFloat(pill.getAttribute('data-t')) || 0;
      playing = true;
      lastTick = performance.now();
      seekMotion(currentTime);
      syncHud();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
      e.preventDefault();
      playing = !playing;
      lastTick = performance.now();
      syncHud();
    }
  });
})();
