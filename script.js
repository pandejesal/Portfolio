/* Jesal Pande portfolio — interactions.
   Progressive enhancement only: the page is fully readable without JS. */
(() => {
    'use strict';

    const root = document.documentElement;

    /* ---------- Theme toggle ---------- */
    const THEME_KEY = 'jp-theme';
    try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
    } catch (err) { /* storage may be unavailable */ }

    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        const syncLabel = () => {
            const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
            themeToggle.setAttribute('aria-label', `Switch to ${next} theme`);
        };
        syncLabel();
        themeToggle.addEventListener('click', () => {
            const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
            root.dataset.theme = next;
            try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* ignore */ }
            syncLabel();
        });
    }

    /* ---------- Mobile navigation ---------- */
    const navToggle = document.getElementById('nav-toggle');
    const nav = document.getElementById('site-nav');

    const setNavOpen = (open) => {
        if (!nav || !navToggle) return;
        nav.classList.toggle('open', open);
        navToggle.setAttribute('aria-expanded', String(open));
    };

    if (navToggle && nav) {
        navToggle.addEventListener('click', () => setNavOpen(!nav.classList.contains('open')));
        nav.addEventListener('click', (event) => {
            if (event.target.closest('a')) setNavOpen(false);
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') setNavOpen(false);
        });
    }

    /* ---------- Active section in the nav ---------- */
    const navLinks = Array.from(document.querySelectorAll('#site-nav a[href^="#"]'));
    const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
        const spy = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                navLinks.forEach((link) => link.removeAttribute('aria-current'));
                const active = navLinks.find(
                    (link) => link.getAttribute('href') === '#' + entry.target.id
                );
                if (active) active.setAttribute('aria-current', 'true');
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach((section) => spy.observe(section));
    }

    /* ---------- Reveal on scroll ---------- */
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealTargets = document.querySelectorAll(
        '.section-head, .project-card, .skill-card, .timeline-item, .edu-item, .contact-card'
    );

    if (!prefersReducedMotion && 'IntersectionObserver' in window && revealTargets.length) {
        revealTargets.forEach((el) => el.classList.add('will-reveal'));
        const revealer = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
        revealTargets.forEach((el) => revealer.observe(el));
    }

    /* ---------- Footer year ---------- */
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());

    /* ---------- Live GitHub stats (optional) ---------- */
    const starBadges = Array.from(document.querySelectorAll('[data-repo]'));
    fetch('https://api.github.com/users/pandejesal/repos?per_page=100')
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('GitHub API ' + res.status))))
        .then((repos) => {
            if (!Array.isArray(repos)) return;
            const byName = new Map(repos.map((repo) => [repo.name.toLowerCase(), repo]));
            const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);

            document.querySelectorAll('[data-stat="repos"]').forEach((el) => {
                el.textContent = String(repos.length);
            });
            document.querySelectorAll('[data-stat="stars"]').forEach((el) => {
                el.textContent = String(totalStars);
            });

            starBadges.forEach((badge) => {
                const repo = byName.get(badge.dataset.repo.toLowerCase());
                if (!repo) return;
                badge.textContent = '\u2605 ' + repo.stargazers_count;
                badge.hidden = false;
            });
        })
        .catch(() => { /* keep the static fallbacks */ });
})();
