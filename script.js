/* ========================================
   TUANA — Script principal
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ── NAVBAR ──
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close mobile menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // ── BEST SELLERS CAROUSEL ──
  const slides = document.querySelectorAll('.carousel-slide');
  const dots = document.querySelectorAll('.dot');
  const arrowLeft = document.querySelector('.carousel-arrow--left');
  const arrowRight = document.querySelector('.carousel-arrow--right');

  let currentSlide = 0;
  let autoAdvanceTimer = null;
  let isTransitioning = false;

  function goToSlide(index) {
    if (isTransitioning) return;
    isTransitioning = true;

    // Clear any pending auto-advance
    clearTimeout(autoAdvanceTimer);

    // Deactivate current slide
    const currentEl = slides[currentSlide];
    const currentVideo = currentEl.querySelector('.slide-video');
    const currentOverlay = currentEl.querySelector('.slide-overlay');

    currentOverlay.classList.remove('visible');
    currentEl.classList.remove('active');
    currentVideo.pause();
    currentVideo.currentTime = 0;

    // Activate new slide
    currentSlide = index;
    const newEl = slides[currentSlide];
    const newVideo = newEl.querySelector('.slide-video');
    const newOverlay = newEl.querySelector('.slide-overlay');

    newEl.classList.add('active');

    // Update dots
    dots.forEach(d => d.classList.remove('active'));
    dots[currentSlide].classList.add('active');

    // Play video from start
    newVideo.currentTime = 0;
    newOverlay.classList.remove('visible');

    // Small delay to let the fade transition happen, then play
    setTimeout(() => {
      newVideo.play().catch(() => {});
      isTransitioning = false;
    }, 100);

    // When video ends: show overlay, then auto-advance after 10s
    newVideo.onended = () => {
      newOverlay.classList.add('visible');
      autoAdvanceTimer = setTimeout(() => {
        const next = (currentSlide + 1) % slides.length;
        goToSlide(next);
      }, 10000);
    };
  }

  // Arrow navigation
  arrowLeft.addEventListener('click', () => {
    const prev = (currentSlide - 1 + slides.length) % slides.length;
    goToSlide(prev);
  });

  arrowRight.addEventListener('click', () => {
    const next = (currentSlide + 1) % slides.length;
    goToSlide(next);
  });

  // Dot navigation
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.dataset.index);
      if (idx !== currentSlide) goToSlide(idx);
    });
  });

  // Touch swipe support
  let touchStartX = 0;
  let touchEndX = 0;
  const carouselTrack = document.querySelector('.carousel-track');

  carouselTrack.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  carouselTrack.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        // Swipe left → next
        goToSlide((currentSlide + 1) % slides.length);
      } else {
        // Swipe right → prev
        goToSlide((currentSlide - 1 + slides.length) % slides.length);
      }
    }
  }, { passive: true });

  // Initialize first slide — play when visible
  const bestsellersSection = document.getElementById('bestsellers');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const firstVideo = slides[0].querySelector('.slide-video');
        firstVideo.currentTime = 0;
        firstVideo.play().catch(() => {});

        firstVideo.onended = () => {
          slides[0].querySelector('.slide-overlay').classList.add('visible');
          autoAdvanceTimer = setTimeout(() => {
            goToSlide(1);
          }, 10000);
        };

        observer.disconnect();
      }
    });
  }, { threshold: 0.3 });

  observer.observe(bestsellersSection);

  // ── OPEN/CLOSED STATUS ──
  const statusEl = document.getElementById('openStatus');
  if (statusEl) {
    function updateStatus() {
      const now = new Date();
      // Romania is UTC+3 (EEST) or UTC+2 (EET)
      const roTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Bucharest' }));
      const day = roTime.getDay(); // 0=Sun
      const hours = roTime.getHours();
      const minutes = roTime.getMinutes();
      const time = hours * 60 + minutes;

      let openTime, closeTime;

      if (day === 0) {
        // Sunday
        openTime = 6 * 60;
        closeTime = 15 * 60;
      } else if (day === 6) {
        // Saturday
        openTime = 6 * 60;
        closeTime = 22 * 60;
      } else {
        // Monday–Friday
        openTime = 5 * 60;
        closeTime = 22 * 60;
      }

      const isOpen = time >= openTime && time < closeTime;

      if (isOpen) {
        const closeHour = Math.floor(closeTime / 60);
        statusEl.textContent = `Suntem deschiși — până la ${closeHour}:00`;
        statusEl.className = 'contact-status open';
      } else {
        // Find next opening
        let nextDay, nextOpen;
        if (day === 0 && time >= closeTime) {
          nextOpen = '05:00'; // Monday
        } else if (day === 6 && time >= closeTime) {
          nextOpen = '06:00'; // Sunday
        } else if (time < openTime) {
          nextOpen = `${String(Math.floor(openTime / 60)).padStart(2, '0')}:00`;
        } else {
          // After close on weekday
          if (day === 5) nextOpen = '06:00'; // Saturday
          else nextOpen = '05:00'; // Next weekday
        }
        statusEl.textContent = `Închis acum — deschidem la ${nextOpen}`;
        statusEl.className = 'contact-status closed';
      }
    }

    updateStatus();
    setInterval(updateStatus, 60000);
  }

  // ── SCROLL REVEAL ANIMATIONS ──
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.3,
      rootMargin: '0px 0px -120px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  }

});
