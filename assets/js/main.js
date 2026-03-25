/**
 * BATICONFORT – JavaScript principal
 * ES6, pas de dépendances externes
 */

'use strict';

/* ============================================================
   CLASSE PRINCIPALE
   ============================================================ */
class BaticonfortApp {
  constructor() {
    this.lastScrollY = 0;
    this.scrollTimer = null;
    this.init();
  }

  init() {
    document.addEventListener('DOMContentLoaded', () => {
      this.initNavigation();
      this.initScrollEffects();
      this.initAnimationsOnScroll();
      this.initBackToTop();
      this.initImageErrors();
      this.initLazyImages();

      // Pages spécifiques
      if (document.querySelector('.contact-form-el')) this.initContactForm();
      if (document.querySelector('.main-filter-btn')) this.initFilters();
      if (document.querySelector('.carrousel')) this.initCarrousels();
      if (document.querySelector('.modal')) this.initModal();
      if (document.querySelector('.stat-number')) this.initCounters();
    });
  }

  /* ──────────────────────────────────────────────
     NAVIGATION
     ────────────────────────────────────────────── */
  initNavigation() {
    const navbar    = document.querySelector('.navbar');
    const toggle    = document.querySelector('.menu-toggle');
    const menu      = document.querySelector('.nav-menu');
    const overlay   = document.querySelector('.nav-overlay');
    const navLinks  = document.querySelectorAll('.nav-link');

    if (!navbar) return;

    // Scroll – opacité et masquage
    const handleScroll = () => {
      const sy = window.scrollY;
      if (sy > 100) navbar.classList.add('scrolled');
      else          navbar.classList.remove('scrolled');

      if (sy > this.lastScrollY && sy > 200) navbar.classList.add('hidden');
      else                                    navbar.classList.remove('hidden');

      this.lastScrollY = sy;
    };

    window.addEventListener('scroll', () => {
      if (this.scrollTimer) return;
      this.scrollTimer = requestAnimationFrame(() => {
        handleScroll();
        this.scrollTimer = null;
      });
    }, { passive: true });

    // Mobile toggle
    const openMenu = () => {
      menu?.classList.add('active');
      toggle?.classList.add('active');
      overlay?.classList.add('active');
      document.body.style.overflow = 'hidden';
      toggle?.setAttribute('aria-expanded', 'true');
    };

    const closeMenu = () => {
      menu?.classList.remove('active');
      toggle?.classList.remove('active');
      overlay?.classList.remove('active');
      document.body.style.overflow = '';
      toggle?.setAttribute('aria-expanded', 'false');
    };

    toggle?.addEventListener('click', () => {
      const isOpen = menu?.classList.contains('active');
      isOpen ? closeMenu() : openMenu();
    });

    overlay?.addEventListener('click', closeMenu);

    navLinks.forEach(link => link.addEventListener('click', closeMenu));

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeMenu();
    });

    // Active link
    const current = window.location.pathname.split('/').pop() || 'index.html';
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === current || (current === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });
  }

  /* ──────────────────────────────────────────────
     SCROLL EFFECTS (back-to-top déjà géré séparément)
     ────────────────────────────────────────────── */
  initScrollEffects() {
    // Géré via initBackToTop et initNavigation
  }

  /* ──────────────────────────────────────────────
     ANIMATIONS AU SCROLL (Intersection Observer)
     ────────────────────────────────────────────── */
  initAnimationsOnScroll() {
    const targets = document.querySelectorAll(
      '.service-card, .team-member, .value-card, .portfolio-item, ' +
      '.guarantee-card, .stat-item, .animate-on-scroll, .engagement-card, ' +
      '.contact-icon-card, .legal-item, .timeline-item, .rge-card'
    );

    if (!targets.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    // Ajouter la classe de base et observer
    targets.forEach((el, i) => {
      if (!el.classList.contains('animate-on-scroll')) {
        el.classList.add('animate-on-scroll');
      }
      // Stagger automatique pour les grilles
      const parent = el.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children).filter(c => c.classList.contains(el.classList[0]));
        const idx = siblings.indexOf(el);
        if (idx >= 0 && idx <= 5) {
          el.style.transitionDelay = `${idx * 0.1}s`;
        }
      }
      observer.observe(el);
    });
  }

  /* ──────────────────────────────────────────────
     COMPTEURS STATISTIQUES
     ────────────────────────────────────────────── */
  initCounters() {
    const statNumbers = document.querySelectorAll('.stat-number');
    if (!statNumbers.length) return;

    const animateCounter = (el) => {
      const raw = el.textContent.trim();
      const suffix = raw.replace(/[0-9]/g, '');
      const target = parseInt(raw.replace(/\D/g, ''), 10);
      if (isNaN(target)) return;

      const duration = 1600;
      const start = performance.now();

      const update = (now) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3); // cubic ease out
        const current = Math.round(target * ease);
        el.textContent = current + suffix;
        if (progress < 1) requestAnimationFrame(update);
      };

      requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    statNumbers.forEach(el => observer.observe(el));
  }

  /* ──────────────────────────────────────────────
     BACK TO TOP
     ────────────────────────────────────────────── */
  initBackToTop() {
    const btn = document.querySelector('.back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) btn.classList.add('visible');
      else                       btn.classList.remove('visible');
    }, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ──────────────────────────────────────────────
     GESTION ERREURS IMAGES
     ────────────────────────────────────────────── */
  initImageErrors() {
    const placeholder = this.createPlaceholderSVG();
    document.querySelectorAll('img').forEach(img => {
      img.addEventListener('error', () => {
        img.src = placeholder;
        img.alt = 'BATICONFORT';
      });
    });
  }

  createPlaceholderSVG() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#f0f4f8"/>
      <text x="200" y="135" text-anchor="middle" font-family="Montserrat,sans-serif" font-size="22" font-weight="700" fill="#2971BB">BATICONFORT</text>
      <text x="200" y="165" text-anchor="middle" font-family="Raleway,sans-serif" font-size="13" fill="#7f8c8d">Plâtrerie &amp; Rénovation</text>
      <rect x="175" y="180" width="50" height="4" rx="2" fill="#2971BB"/>
    </svg>`;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  }

  /* ──────────────────────────────────────────────
     LAZY LOADING
     ────────────────────────────────────────────── */
  initLazyImages() {
    const lazyImgs = document.querySelectorAll('img[data-src]');
    if (!lazyImgs.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          observer.unobserve(img);
        }
      });
    }, { rootMargin: '200px' });

    lazyImgs.forEach(img => observer.observe(img));
  }

  /* ──────────────────────────────────────────────
     FILTRES RÉALISATIONS
     ────────────────────────────────────────────── */
  initFilters() {
    const mainBtns = document.querySelectorAll('.main-filter-btn');
    const photosSection = document.querySelector('.photos-section');
    const videosSection = document.querySelector('.videos-section');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const categories = document.querySelectorAll('.portfolio-category');

    // Filtre principal (Photos / Vidéos)
    mainBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        mainBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const target = btn.dataset.filter;
        if (target === 'photos') {
          photosSection?.classList.remove('hidden');
          videosSection?.classList.add('hidden');
          // Reset secondary filters
          filterBtns.forEach(b => b.classList.remove('active'));
          document.querySelector('.filter-btn[data-filter="all"]')?.classList.add('active');
          categories.forEach(c => c.classList.remove('hidden'));
        } else {
          photosSection?.classList.add('hidden');
          videosSection?.classList.remove('hidden');
        }
      });
    });

    // Filtres secondaires
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        categories.forEach(cat => {
          if (filter === 'all' || cat.dataset.category === filter) {
            cat.classList.remove('hidden');
          } else {
            cat.classList.add('hidden');
          }
        });
      });
    });
  }

  /* ──────────────────────────────────────────────
     CARROUSELS
     ────────────────────────────────────────────── */
  initCarrousels() {
    document.querySelectorAll('.carrousel').forEach(el => new Carrousel(el));
  }

  /* ──────────────────────────────────────────────
     MODALE IMAGE
     ────────────────────────────────────────────── */
  initModal() {
    const modal = document.querySelector('.modal');
    const modalImg = modal?.querySelector('.modal-img');
    const closeBtn = modal?.querySelector('.modal-close');
    const prevBtn = document.querySelector('#modal-prev');
    const nextBtn = document.querySelector('#modal-next');
    if (!modal || !modalImg) return;

    let currentImages = [];
    let currentIndex = 0;

    const openModal = (src, alt, images, index) => {
      modalImg.src = src;
      modalImg.alt = alt || 'Réalisation BATICONFORT';
      currentImages = images || [src];
      currentIndex = index || 0;
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
      updateModalNav();
    };

    const closeModal = () => {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    };

    const updateModalNav = () => {
      if (prevBtn) prevBtn.style.display = currentImages.length > 1 ? 'flex' : 'none';
      if (nextBtn) nextBtn.style.display = currentImages.length > 1 ? 'flex' : 'none';
    };

    const navigate = (dir) => {
      currentIndex = (currentIndex + dir + currentImages.length) % currentImages.length;
      const imgEl = currentImages[currentIndex];
      modalImg.src = imgEl.src;
      modalImg.alt = imgEl.alt;
    };

    // Clic sur images des carrousels
    document.querySelectorAll('.carrousel-item-img').forEach((img, i) => {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => {
        const carrousel = img.closest('.carrousel');
        const allImgs = Array.from(carrousel?.querySelectorAll('.carrousel-item-img') || [img]);
        const idx = allImgs.indexOf(img);
        openModal(img.src || img.dataset.src, img.alt, allImgs, idx);
      });
    });

    closeBtn?.addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    prevBtn?.addEventListener('click', () => navigate(-1));
    nextBtn?.addEventListener('click', () => navigate(1));

    document.addEventListener('keydown', e => {
      if (!modal.classList.contains('active')) return;
      if (e.key === 'Escape')      closeModal();
      if (e.key === 'ArrowLeft')   navigate(-1);
      if (e.key === 'ArrowRight')  navigate(1);
    });
  }

  /* ──────────────────────────────────────────────
     FORMULAIRE DE CONTACT
     ────────────────────────────────────────────── */
  initContactForm() {
    const form = document.querySelector('.contact-form-el');
    if (!form) return;

    // Validation en temps réel
    form.querySelectorAll('[required]').forEach(field => {
      field.addEventListener('blur', () => this.validateField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('error')) this.validateField(field);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      form.querySelectorAll('[required]').forEach(field => {
        if (!this.validateField(field)) valid = false;
      });

      if (!valid) {
        this.showNotification('error', 'Formulaire incomplet', 'Veuillez corriger les champs indiqués en rouge.');
        return;
      }

      // Construire le mailto
      const data = {
        nom:         form.querySelector('#nom')?.value.trim(),
        email:       form.querySelector('#email')?.value.trim(),
        telephone:   form.querySelector('#telephone')?.value.trim(),
        ville:       form.querySelector('#ville')?.value.trim(),
        travaux:     form.querySelector('#travaux')?.value,
        description: form.querySelector('#description')?.value.trim(),
        surface:     form.querySelector('input[name="surface"]:checked')?.value || 'Non précisé',
      };

      const sujet = encodeURIComponent(`Demande de devis - ${data.nom}`);
      const corps = encodeURIComponent(
        `Bonjour BATICONFORT,\n\n` +
        `Je souhaite obtenir un devis pour des travaux de ${data.travaux}.\n\n` +
        `--- Mes coordonnées ---\n` +
        `Nom : ${data.nom}\n` +
        `Email : ${data.email}\n` +
        `Téléphone : ${data.telephone}\n` +
        `Ville : ${data.ville}\n\n` +
        `--- Détails du projet ---\n` +
        `Type de travaux : ${data.travaux}\n` +
        `Surface approximative : ${data.surface}\n` +
        `Description :\n${data.description}\n\n` +
        `Cordialement,\n${data.nom}`
      );

      window.location.href = `mailto:baticonfort57@gmail.com?subject=${sujet}&body=${corps}`;
      this.showNotification('success', 'Demande envoyée !', 'Votre client mail va s\'ouvrir. Merci pour votre confiance.');
      form.reset();
    });
  }

  validateField(field) {
    const type = field.type || field.tagName.toLowerCase();
    let valid = true;
    const errorEl = field.parentElement.querySelector('.error-msg');

    if (field.required && !field.value.trim()) {
      valid = false;
      if (errorEl) { errorEl.textContent = 'Ce champ est obligatoire.'; errorEl.style.display = 'block'; }
    } else if (type === 'email' && field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
      valid = false;
      if (errorEl) { errorEl.textContent = 'Adresse email invalide.'; errorEl.style.display = 'block'; }
    } else if (type === 'tel' && field.value && !/^[\d\s\+\-\.]{8,15}$/.test(field.value)) {
      valid = false;
      if (errorEl) { errorEl.textContent = 'Numéro de téléphone invalide.'; errorEl.style.display = 'block'; }
    } else if (field.type === 'checkbox' && field.required && !field.checked) {
      valid = false;
      if (errorEl) { errorEl.textContent = 'Vous devez accepter la politique de confidentialité.'; errorEl.style.display = 'block'; }
    } else {
      if (errorEl) { errorEl.style.display = 'none'; }
    }

    field.classList.toggle('error', !valid);
    return valid;
  }

  showNotification(type, title, message) {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();

    const notif = document.createElement('div');
    notif.className = `notification ${type === 'error' ? 'error' : ''}`;
    notif.setAttribute('role', 'alert');
    notif.setAttribute('aria-live', 'assertive');
    notif.innerHTML = `
      <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i>
      <div>
        <h4>${title}</h4>
        <p>${message}</p>
      </div>
    `;
    document.body.appendChild(notif);
    requestAnimationFrame(() => notif.classList.add('show'));
    setTimeout(() => {
      notif.classList.remove('show');
      setTimeout(() => notif.remove(), 400);
    }, 5000);
  }
}

/* ============================================================
   CLASSE CARROUSEL
   ============================================================ */
class Carrousel {
  constructor(el) {
    this.el       = el;
    this.track    = el.querySelector('.carrousel-track');
    this.items    = el.querySelectorAll('.carrousel-item');
    this.prevBtn  = el.querySelector('.btn-carrousel-prev');
    this.nextBtn  = el.querySelector('.btn-carrousel-next');
    this.dotsContainer = el.querySelector('.carrousel-dots');
    this.current  = 0;
    this.count    = this.items.length;
    this.dots     = [];

    if (this.count < 2) {
      // Pas besoin de controls si 1 seule image
      this.prevBtn?.remove();
      this.nextBtn?.remove();
      return;
    }

    this.createDots();
    this.bindEvents();
    this.updatePosition();
  }

  createDots() {
    if (!this.dotsContainer) return;
    this.items.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = `carrousel-dot ${i === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Image ${i + 1}`);
      dot.addEventListener('click', () => this.goToSlide(i));
      this.dotsContainer.appendChild(dot);
      this.dots.push(dot);
    });
  }

  bindEvents() {
    this.prevBtn?.addEventListener('click', () => this.moveSlide(-1));
    this.nextBtn?.addEventListener('click', () => this.moveSlide(1));

    // Touch / swipe
    let startX = 0;
    this.el.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    this.el.addEventListener('touchend', e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) this.moveSlide(diff > 0 ? 1 : -1);
    });

    // Clavier
    this.el.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft')  this.moveSlide(-1);
      if (e.key === 'ArrowRight') this.moveSlide(1);
    });

    this.el.setAttribute('tabindex', '0');
  }

  moveSlide(dir) {
    this.current = (this.current + dir + this.count) % this.count;
    this.updatePosition();
  }

  goToSlide(index) {
    this.current = index;
    this.updatePosition();
  }

  updatePosition() {
    if (this.track) {
      this.track.style.transform = `translateX(-${this.current * 100}%)`;
    }
    this.dots.forEach((dot, i) => dot.classList.toggle('active', i === this.current));
  }
}

/* ============================================================
   LANCEMENT
   ============================================================ */
const app = new BaticonfortApp();
