// Map initialization
if (window.L && document.getElementById('location-map')) {
    const map = L.map('location-map', {
        zoomControl: false,
        scrollWheelZoom: false,
        dragging: false,
        doubleClickZoom: false,
        touchZoom: false,
        attributionControl: false
    }).setView([23.0225, 72.5714], 10); // Ahmedabad, city level

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19
    }).addTo(map);

    const customIcon = L.divIcon({
        className: 'custom-ping-marker',
        html: '<div class="map-ping-container"><div class="map-ping-dot"></div><div class="map-ping-animation"></div></div>',
        iconSize: [12, 12],
        iconAnchor: [6, 6]
    });

    L.marker([23.0225, 72.5714], {icon: customIcon}).addTo(map);
}

// Back to Top functionality
document.addEventListener("DOMContentLoaded", () => {
    const backToTopBtn = document.getElementById('back-to-top');
    
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        }, { passive: true });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
});

// Theme Toggle functionality
document.addEventListener("DOMContentLoaded", () => {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');

    const moonIcon = '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>';
    const sunIcon = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>';

    const syncIcon = () => {
        const isMidnight = document.documentElement.getAttribute('data-theme') === 'midnight-blue';
        if (themeIcon) themeIcon.innerHTML = isMidnight ? sunIcon : moonIcon;
        if (themeToggleBtn) {
            themeToggleBtn.setAttribute('aria-label', isMidnight ? 'Switch to black theme' : 'Switch to midnight blue theme');
        }
    };

    // Restore saved theme
    let currentTheme = 'dark-black';
    try {
        currentTheme = localStorage.getItem('theme') || 'dark-black';
    } catch (err) { /* storage may be unavailable */ }
    if (currentTheme === 'midnight-blue') {
        document.documentElement.setAttribute('data-theme', 'midnight-blue');
    }
    syncIcon();

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const isMidnight = document.documentElement.getAttribute('data-theme') === 'midnight-blue';
            if (isMidnight) {
                document.documentElement.removeAttribute('data-theme');
            } else {
                document.documentElement.setAttribute('data-theme', 'midnight-blue');
            }
            try {
                localStorage.setItem('theme', isMidnight ? 'dark-black' : 'midnight-blue');
            } catch (err) { /* storage may be unavailable */ }
            syncIcon();
        });
    }
});

// Copy email to clipboard (with a fallback for non-secure contexts)
document.addEventListener("DOMContentLoaded", () => {
    const copyBtn = document.getElementById('copy-email');
    const feedback = document.getElementById('copy-feedback');
    const email = document.getElementById('email-text');

    if (!copyBtn || !email) return;

    const showFeedback = (message) => {
        if (!feedback) return;
        feedback.textContent = message;
        window.clearTimeout(showFeedback.timer);
        showFeedback.timer = window.setTimeout(() => { feedback.textContent = ''; }, 1800);
    };

    const fallbackCopy = (text) => {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        document.body.removeChild(area);
        return ok;
    };

    copyBtn.addEventListener('click', async () => {
        const text = email.textContent.trim();
        let ok = false;
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                ok = true;
            } catch (err) { ok = false; }
        }
        if (!ok) ok = fallbackCopy(text);
        showFeedback(ok ? 'Copied!' : 'Select and copy manually');
    });
});