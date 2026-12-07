document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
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
      if (event.key === 'Escape') {
        closeMenu();
      }
    });
  }

  // Scroll reveal animations
  const revealElements = document.querySelectorAll('[data-reveal]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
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

    revealElements.forEach((el) => observer.observe(el));
  }

  // Painel interativo de Peças do Quebra-Cabeça (Dimensões do TEA)
  const puzzleTiles = document.querySelectorAll('.puzzle-tile');
  const dimPanels = document.querySelectorAll('.dim-panel');
  const puzzleReadout = document.querySelector('.puzzle-readout');
  const dimAccents = {
    comunicacao: '#062b8c',
    sensorial: '#0284c7',
    interesses: '#eab308',
    rotina: '#dc2626',
  };

  puzzleTiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      const dim = tile.getAttribute('data-dim');
      const targetId = `dim-${dim}`;

      if (puzzleReadout && dim && dimAccents[dim]) {
        puzzleReadout.style.setProperty('--readout-accent', dimAccents[dim]);
      }

      puzzleTiles.forEach((t) => {
        const isCurrent = t === tile;
        t.classList.toggle('is-active', isCurrent);
        t.setAttribute('aria-selected', String(isCurrent));
      });

      dimPanels.forEach((panel) => {
        const isCurrent = panel.id === targetId;
        panel.classList.toggle('is-active', isCurrent);
        panel.hidden = !isCurrent;
      });
    });
  });

  // Sanfona / FAQ (Mitos, Fatos e Dúvidas — fecha os demais ao abrir um)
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

  // Copy CNPJ button
  const copyButtons = document.querySelectorAll('.copy-btn');
  const feedback = document.querySelector('.copy-feedback');

  copyButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      const value = button.getAttribute('data-copy');
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        if (feedback) {
          feedback.textContent = `Copiado: ${value}`;
        }
      } catch {
        if (feedback) {
          feedback.textContent = `Não foi possível copiar automaticamente. Valor: ${value}`;
        }
      }
    });
  });

  // 3D Tilt on hover for cards and visual frames
  const supportsHover = window.matchMedia('(hover: hover)').matches;
  if (supportsHover && !prefersReducedMotion) {
    const tiltTargets = document.querySelectorAll(
      '.logo-card, .real-photo-frame, .puzzle-tile, .tea-real-photo, .symbol-item, .civic-card, .pilares-resumo-card, .support-card, .info-card'
    );

    tiltTargets.forEach((card) => {
      card.classList.add('tilt-3d');

      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        const maxTilt = card.classList.contains('puzzle-tile') ? 12 : 7;

        card.style.setProperty('--rx', `${(-y * maxTilt).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${(x * maxTilt).toFixed(2)}deg`);
      });

      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // Mensagem para doação e visita à sede após 3 minutos (180.000 ms)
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
    if (closeBtn) {
      closeBtn.addEventListener('click', closeToast);
    }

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
