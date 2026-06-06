(function () {

  var isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

  /* ===== CURSOR TRAIL (desktop only) ===== */
  if (!isTouch) {
    var glow = document.getElementById('cursor-glow');
    var trailContainer = document.getElementById('cursor-trail-container');
    var mouseX = -100, mouseY = -100;
    var prevX = -100, prevY = -100;
    var trailInterval;

    document.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      glow.style.left = mouseX + 'px';
      glow.style.top = mouseY + 'px';
      if (!trailInterval) {
        spawnTrail();
        trailInterval = setInterval(spawnTrail, 30);
      }
    });

    document.addEventListener('mouseleave', function () {
      clearInterval(trailInterval);
      trailInterval = null;
      glow.style.opacity = '0';
    });

    document.addEventListener('mouseenter', function () {
      glow.style.opacity = '1';
    });

    function spawnTrail() {
      var dx = mouseX - prevX;
      var dy = mouseY - prevY;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 3) return;

      var trail = document.createElement('div');
      trail.className = 'cursor-trail';
      trail.style.left = mouseX + 'px';
      trail.style.top = mouseY + 'px';
      trailContainer.appendChild(trail);

      if (Math.random() < 0.4) {
        var particle = document.createElement('div');
        particle.className = 'cursor-trail particle';
        particle.style.left = mouseX + 'px';
        particle.style.top = mouseY + 'px';
        var angle = Math.random() * Math.PI * 2;
        var spread = 10 + Math.random() * 20;
        particle.style.setProperty('--dx', Math.cos(angle) * spread + 'px');
        particle.style.setProperty('--dy', Math.sin(angle) * spread + 'px');
        trailContainer.appendChild(particle);
        setTimeout(function () { particle.remove(); }, 1200);
      }

      setTimeout(function () { trail.remove(); }, 800);
      prevX = mouseX;
      prevY = mouseY;
    }
  }

  /* ===== NAV ===== */
  var navbar = document.getElementById('navbar');
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');
  var lastScrollY = 0;

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      navLinks.classList.toggle('open');
    });
  }

  if (navLinks) {
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
      });
    });
  }

  function handleNavScroll() {
    var sy = window.scrollY;
    if (sy < 100) {
      navbar.classList.remove('hidden');
      return;
    }
    if (sy > lastScrollY + 10) {
      navbar.classList.add('hidden');
    } else if (sy < lastScrollY - 10) {
      navbar.classList.remove('hidden');
    }
    lastScrollY = sy;
  }

  if (navbar) {
    window.addEventListener('scroll', handleNavScroll, { passive: true });
  }

  /* ===== COUNTER ANIMATION ===== */
  function animateCounters() {
    document.querySelectorAll('.stat-num[data-target]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-target'));
      var current = 0;
      var increment = target / 60;
      var isFloat = target % 1 !== 0;
      var timer = setInterval(function () {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        el.textContent = isFloat ? current.toFixed(1) : Math.floor(current);
      }, 20);
    });
  }

  /* ===== SCROLL REVEAL ===== */
  function initScrollReveal() {
    var items = document.querySelectorAll(
      '.beta-card, .mod-card, .lore-item, .weapon-card, .timeline-item, .stat, .tow-item, .enemy-card, .char-card, .merchant-quotes blockquote'
    );

    items.forEach(function (el, i) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(24px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      el.style.transitionDelay = ((i % 6) * 0.06) + 's';
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);

          if (entry.target.classList.contains('stat-num')) {
            animateCounters();
          }
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ===== STATIC NOISE ===== */
  (function addNoise() {
    var canvas = document.createElement('canvas');
    canvas.id = 'noise-canvas';
    canvas.width = 128;
    canvas.height = 128;
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');

    function renderNoise() {
      var imgData = ctx.createImageData(128, 128);
      var data = imgData.data;
      for (var i = 0; i < data.length; i += 4) {
        var v = Math.random() * 255;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
      ctx.putImageData(imgData, 0, 0);
      requestAnimationFrame(renderNoise);
    }
    renderNoise();
  })();

  /* ===== TYPEWRITER ===== */
  (function typeWriter() {
    var el = document.querySelector('.hero-sub');
    if (!el) return;
    var text = el.textContent;
    el.textContent = '';
    var i = 0;
    function type() {
      if (i < text.length) {
        el.textContent += text.charAt(i);
        i++;
        setTimeout(type, 40 + Math.random() * 60);
      }
    }
    setTimeout(type, 1500);
  })();

  /* ===== PARALLAX ===== */
  window.addEventListener('scroll', function () {
    var hero = document.getElementById('hero');
    if (!hero) return;
    var rect = hero.getBoundingClientRect();
    if (rect.bottom > 0) {
      var progress = -rect.top / window.innerHeight;
      var content = hero.querySelector('.hero-content');
      if (content) {
        content.style.transform = 'translateY(' + (progress * 30) + 'px)';
        content.style.opacity = Math.max(0, 1 - progress * 1.5);
      }
    }
  }, { passive: true });

  /* ===== INIT ===== */
  document.addEventListener('DOMContentLoaded', function () {
    initScrollReveal();
    setTimeout(animateCounters, 500);
  });

})();
