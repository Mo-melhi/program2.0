/* =============================================================
   KickOut (كيك أوت) — Interactivity
   Vanilla JS only: header scroll, mobile nav, scroll reveals,
   floating particles, mouse parallax, score count-up, card tilt.
   ============================================================= */

(function () {
    'use strict';

    const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    /* ---------------------------------------------------------
       1. Sticky header — darken + blur on scroll
       --------------------------------------------------------- */
    const header = document.getElementById('siteHeader');

    function onScrollHeader() {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', onScrollHeader, { passive: true });
    onScrollHeader();

    /* ---------------------------------------------------------
       2. Mobile navigation toggle
       --------------------------------------------------------- */
    const navToggle = document.getElementById('navToggle');
    const nav = document.getElementById('primaryNav');

    function closeNav() {
        nav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'فتح القائمة');
    }

    navToggle.addEventListener('click', function () {
        const isOpen = nav.classList.toggle('open');
        navToggle.classList.toggle('open', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
        navToggle.setAttribute('aria-label', isOpen ? 'إغلاق القائمة' : 'فتح القائمة');
    });

    // Close menu when a link is clicked (mobile)
    nav.querySelectorAll('.nav__link').forEach(function (link) {
        link.addEventListener('click', closeNav);
    });

    /* ---------------------------------------------------------
       3. Scroll reveal via IntersectionObserver
       --------------------------------------------------------- */
    const revealEls = document.querySelectorAll('.reveal');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach(function (el) { el.classList.add('in'); });
    } else {
        const revealObserver = new IntersectionObserver(
            function (entries, observer) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
        );
        revealEls.forEach(function (el) { revealObserver.observe(el); });
    }

    /* ---------------------------------------------------------
       4. Floating gold particles
       --------------------------------------------------------- */
    const particleContainer = document.getElementById('particles');

    function spawnParticles() {
        if (prefersReducedMotion || !particleContainer) return;
        const count = window.innerWidth < 768 ? 16 : 34;

        for (let i = 0; i < count; i++) {
            const p = document.createElement('span');
            p.className = 'particle';
            const size = 2 + Math.random() * 4;
            p.style.left = Math.random() * 100 + 'vw';
            p.style.width = size + 'px';
            p.style.height = size + 'px';
            p.style.animationDuration = 9 + Math.random() * 12 + 's';
            p.style.animationDelay = -(Math.random() * 18) + 's';
            p.style.opacity = String(0.3 + Math.random() * 0.5);
            particleContainer.appendChild(p);
        }
    }

    spawnParticles();

    /* ---------------------------------------------------------
       5. Mouse-based parallax (hero elements)
       --------------------------------------------------------- */
    const parallaxEls = document.querySelectorAll('[data-parallax]');

    if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
        let ticking = false;
        let mx = 0;
        let my = 0;

        window.addEventListener('mousemove', function (e) {
            mx = (e.clientX / window.innerWidth - 0.5) * 2;
            my = (e.clientY / window.innerHeight - 0.5) * 2;
            if (!ticking) {
                window.requestAnimationFrame(function () {
                    parallaxEls.forEach(function (el) {
                        const depth = parseFloat(el.getAttribute('data-parallax')) || 0.05;
                        const tx = -mx * depth * 60;
                        const ty = -my * depth * 60;
                        el.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
                    });
                    ticking = false;
                });
                ticking = true;
            }
        });
    }

    /* ---------------------------------------------------------
       6. Category card 3D tilt on hover
       --------------------------------------------------------- */
    if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('[data-tilt]').forEach(function (card) {
            card.addEventListener('mousemove', function (e) {
                const rect = card.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width - 0.5;
                const py = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform =
                    'perspective(800px) rotateX(' + (-py * 8) + 'deg) rotateY(' +
                    (px * 8) + 'deg) translateY(-6px)';
            });
            card.addEventListener('mouseleave', function () {
                card.style.transform = '';
            });
        });
    }

    /* ---------------------------------------------------------
       7. Scoreboard count-up + progress fill
       --------------------------------------------------------- */
    const board = document.querySelector('.board');
    let boardAnimated = false;

    function animateCount(el, target, duration) {
        const start = performance.now();
        function tick(now) {
            const t = Math.min((now - start) / duration, 1);
            // ease-out cubic
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = Math.round(eased * target).toLocaleString('ar-EG');
            if (t < 1) window.requestAnimationFrame(tick);
        }
        window.requestAnimationFrame(tick);
    }

    function runBoard() {
        if (boardAnimated || !board) return;
        boardAnimated = true;

        board.querySelectorAll('[data-count]').forEach(function (el) {
            const target = parseInt(el.getAttribute('data-count'), 10) || 0;
            if (prefersReducedMotion) {
                el.textContent = target.toLocaleString('ar-EG');
            } else {
                animateCount(el, target, 1600);
            }
        });

        const fill = board.querySelector('.board__progress-fill');
        if (fill) {
            const pct = fill.getAttribute('data-fill') || '50';
            // delay so the transition is visible
            window.setTimeout(function () {
                fill.style.width = pct + '%';
            }, 150);
        }
    }

    if (board) {
        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            runBoard();
        } else {
            const boardObserver = new IntersectionObserver(
                function (entries, observer) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            runBoard();
                            observer.disconnect();
                        }
                    });
                },
                { threshold: 0.4 }
            );
            boardObserver.observe(board);
        }
    }

    /* ---------------------------------------------------------
       8. Active nav link highlight on scroll
       --------------------------------------------------------- */
    const sections = ['hero', 'how', 'categories', 'features', 'cta']
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
        const navLinks = nav.querySelectorAll('.nav__link');
        const sectionObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        const id = entry.target.id;
                        navLinks.forEach(function (link) {
                            const match = link.getAttribute('href') === '#' + id;
                            link.style.color = match ? 'var(--text)' : '';
                        });
                    }
                });
            },
            { threshold: 0.5 }
        );
        sections.forEach(function (s) { sectionObserver.observe(s); });
    }

})();