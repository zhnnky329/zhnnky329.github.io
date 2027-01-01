document.addEventListener('DOMContentLoaded', function () {
    const topNav = document.querySelector('.top-nav');
    const sectionLinks = Array.from(document.querySelectorAll('.top-nav-link'));
    const sections = Array.from(document.querySelectorAll('.section'));
    const backToTopButton = document.getElementById('backToTop');
    const themePreference = document.getElementById('theme-preference');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let sectionObserver;
    let currentHref;

    const portraitLink = document.querySelector('.profile-photo-wrap');
    const portraitView = document.querySelector('.portrait-view');
    if (portraitView && typeof portraitView.showModal === 'function') {
        portraitLink.setAttribute('aria-haspopup', 'dialog');
        portraitLink.addEventListener('click', function (event) {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            portraitView.showModal();
            if (!reducedMotion.matches) {
                portraitView.animate(
                    [{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'scale(1)' }],
                    { duration: 200, easing: 'ease-out' }
                );
            }
        });
        portraitView.addEventListener('click', function (event) {
            if (event.target === portraitView) portraitView.close();
        });
    }

    const copyName = document.querySelector('.copy-name');
    if (navigator.clipboard?.writeText) {
        const name = document.querySelector('.chinese-name');
        const status = document.querySelector('.identity [role="status"]');
        let reset;
        copyName.hidden = false;
        copyName.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(name.textContent);
                status.textContent = 'Name copied';
                copyName.classList.add('copied');
                clearTimeout(reset);
                reset = setTimeout(() => {
                    copyName.classList.remove('copied');
                    status.textContent = '';
                }, 1600);
            } catch {
                // Keep manual copying possible when clipboard permission is unavailable.
                window.getSelection()?.selectAllChildren(name);
                status.textContent = 'Name selected. Copy with your keyboard.';
            }
        });
    }

    function updateNavigation() {
        const offset = (topNav ? topNav.offsetHeight : 0) + 40;
        let current = '#about';
        if (window.scrollY > 8) {
            sections.forEach(function (section) {
                if (section.getBoundingClientRect().top <= offset) current = '#' + section.id;
            });
            const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
            if (atBottom && sections.length) {
                // On tall screens, several anchors can share the same final scroll position.
                const target = sections.find(section => '#' + section.id === window.location.hash);
                current = target && target.getBoundingClientRect().top >= topNav.offsetHeight
                    ? '#' + target.id
                    : '#' + sections[sections.length - 1].id;
            }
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
            }
        });
        updateNavigation();
    });
    document.querySelectorAll('.scroll-sentinel').forEach(function (sentinel) { edgeObserver.observe(sentinel); });
    observeSections();
    window.addEventListener('resize', observeSections);
    window.addEventListener('hashchange', updateNavigation);
    window.addEventListener('scrollend', updateNavigation);
    document.fonts.ready.then(observeSections);

    const themeToggle = document.querySelector('.theme-toggle');
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
    function isDark() {
        return themePreference.value === 'system' ? systemTheme.matches : themePreference.value === 'dark';
    }

    function reflectTheme() {
        const dark = isDark();
        themeToggle.setAttribute('aria-pressed', String(dark));
        themeToggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    }

    function setTheme(theme) {
        themePreference.value = theme;
        if (theme === 'system') delete document.documentElement.dataset.theme;
        else document.documentElement.dataset.theme = theme;
        reflectTheme();
        try {
            if (theme === 'system') localStorage.removeItem('homepage-theme');
            else localStorage.setItem('homepage-theme', theme);
        } catch (_) {}
    }

    themePreference.value = document.documentElement.dataset.theme || 'system';
    reflectTheme();
    themeToggle.hidden = false;
    themeToggle.addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark'));
    themePreference.addEventListener('change', () => setTheme(themePreference.value));
    systemTheme.addEventListener('change', reflectTheme);

    if (backToTopButton) {
        backToTopButton.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
            const homeLink = sectionLinks[0];
            if (homeLink) {
                homeLink.focus({ preventScroll: true });
                homeLink.parentElement.scrollTo({ left: 0, behavior: 'instant' });
            }
            if (window.location.hash) {
                window.history.replaceState(null, '', window.location.href.split('#')[0]);
            }
        });
    }
});
