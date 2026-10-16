document.addEventListener('DOMContentLoaded', function () {
    const topNav = document.querySelector('.top-nav');
    const sectionLinks = Array.from(document.querySelectorAll('.top-nav-link'));
    const sections = Array.from(document.querySelectorAll('.section'));
    const backToTopButton = document.getElementById('backToTop');
    const themePreference = document.getElementById('theme-preference');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let sectionObserver;
    let atBottom = false;
    let currentHref;

    function updateNavigation() {
        const offset = (topNav ? topNav.offsetHeight : 0) + 40;
        let current = '#top';
        if (window.scrollY > 8) {
            sections.forEach(function (section) {
                if (section.getBoundingClientRect().top <= offset) current = '#' + section.id;
            });
            if (atBottom && sections.length) current = '#' + sections[sections.length - 1].id;
        }
        if (current === currentHref) return;
        currentHref = current;
        sectionLinks.forEach(function (link) {
            const active = link.getAttribute('href') === current;
            link.classList.toggle('active', active);
            if (active) {
                link.setAttribute('aria-current', 'location');
                // Reveal the active label inside the horizontal mobile navigation only.
                const track = link.parentElement;
                const left = link.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
                if (left < track.scrollLeft) {
                    track.scrollTo({ left: left, behavior: 'instant' });
                } else if (left + link.offsetWidth > track.scrollLeft + track.clientWidth) {
                    track.scrollTo({ left: left + link.offsetWidth - track.clientWidth, behavior: 'instant' });
                }
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    function observeSections() {
        if (sectionObserver) sectionObserver.disconnect();
        const offset = (topNav ? topNav.offsetHeight : 0) + 40;
        sectionObserver = new IntersectionObserver(updateNavigation, {
            rootMargin: '-' + offset + 'px 0px -' + Math.max(0, window.innerHeight - offset - 1) + 'px 0px'
        });
        sections.forEach(function (section) { sectionObserver.observe(section); });
        updateNavigation();
    }

    // Sentinels observe threshold changes without measuring every scroll frame.
    const edgeObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.target.classList.contains('scroll-sentinel-start')) {
                if (topNav) topNav.classList.toggle('is-scrolled', entry.boundingClientRect.bottom < 0);
            } else if (entry.target.classList.contains('scroll-sentinel-return')) {
                if (backToTopButton) backToTopButton.classList.toggle('is-visible', entry.boundingClientRect.bottom < 0);
            } else {
                atBottom = entry.isIntersecting;
            }
        });
        updateNavigation();
    });
    document.querySelectorAll('.scroll-sentinel').forEach(function (sentinel) { edgeObserver.observe(sentinel); });
    observeSections();
    window.addEventListener('resize', observeSections);
    window.addEventListener('hashchange', updateNavigation);
    document.fonts.ready.then(observeSections);

    if (themePreference) {
        themePreference.value = document.documentElement.dataset.theme || 'system';
        themePreference.addEventListener('change', function () {
            const theme = themePreference.value;
            if (theme === 'system') delete document.documentElement.dataset.theme;
            else document.documentElement.dataset.theme = theme;
            try {
                if (theme === 'system') localStorage.removeItem('homepage-theme');
                else localStorage.setItem('homepage-theme', theme);
            } catch (_) {}
        });
    }

    if (backToTopButton) {
        backToTopButton.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
            const homeLink = sectionLinks.find(function (link) { return link.getAttribute('href') === '#top'; });
            if (homeLink) {
                homeLink.focus({ preventScroll: true });
                homeLink.parentElement.scrollTo({ left: 0, behavior: 'instant' });
            }
            if (window.location.hash) {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
            }
        });
    }
});
