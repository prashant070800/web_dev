document.documentElement.classList.add('js');

// Apply saved theme before paint when available (defaults to dark)
(() => {
    try {
        const saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') {
            document.documentElement.setAttribute('data-theme', saved);
        }
    } catch (_) {
        // Ignore storage errors in restricted contexts
    }
})();

document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;
    const body = document.body;
    const header = document.querySelector('.site-header');
    const toggle = document.querySelector('.nav-toggle');
    const themeToggle = document.getElementById('theme-toggle');
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    // Theme toggle (dark default, light optional — matches QWR Achromat)
    const applyTheme = (theme) => {
        root.setAttribute('data-theme', theme);
        if (themeMeta) {
            themeMeta.setAttribute('content', theme === 'light' ? '#f5f5f7' : '#09090b');
        }
        if (themeToggle) {
            const next = theme === 'light' ? 'dark' : 'light';
            themeToggle.setAttribute('aria-label', `Switch to ${next} mode`);
            themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
        }
    };
    applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
            applyTheme(next);
            try {
                localStorage.setItem('theme', next);
            } catch (_) {
                // Ignore storage errors
            }
        });
    }

    // Mobile menu
    const setMenu = (open) => {
        body.classList.toggle('menu-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        if (open && header) header.classList.remove('nav-away');
    };
    toggle.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
    document.querySelectorAll('.nav-menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setMenu(false);
    });

    // Header border, auto-hide on downward scroll, and top scroll progress line
    let lastScrollY = window.scrollY;
    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
        root.style.setProperty('--scroll-progress', `${pct.toFixed(2)}%`);

        if (header) {
            header.classList.toggle('scrolled', y > 8);
            const hide = y > 180 && y > lastScrollY + 4 && !body.classList.contains('menu-open');
            const show = y < lastScrollY - 4 || y <= 180;
            if (hide) header.classList.add('nav-away');
            else if (show) header.classList.remove('nav-away');
        }
        if (y < 260) {
            document.querySelectorAll('.nav-link[href^="#"].active').forEach((l) => l.classList.remove('active'));
        }
        lastScrollY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Reveal on scroll + highlight the current section in the nav
    if ('IntersectionObserver' in window) {
        const revealer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.04, rootMargin: '0px 0px -20px 0px' });
        document.querySelectorAll('.reveal').forEach((el) => revealer.observe(el));

        const links = document.querySelectorAll('.nav-link[href^="#"]');
        const spy = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id));
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));
    } else {
        document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
    }

    // Click-to-load YouTube embeds (keeps the page light until a video is wanted)
    document.querySelectorAll('.video[data-yt]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const iframe = document.createElement('iframe');
            iframe.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.yt}?autoplay=1&start=${btn.dataset.start || 0}`;
            iframe.title = btn.getAttribute('aria-label').replace('Play ', '');
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            iframe.allowFullscreen = true;
            const wrap = document.createElement('div');
            wrap.className = 'video';
            wrap.appendChild(iframe);
            btn.replaceWith(wrap);
        }, { once: true });
    });

    // Subtle monochrome acoustic wave + optical arc backdrop in the hero
    const canvas = document.getElementById('hero-ambient');
    if (canvas && canvas.getContext) {
        const ctx = canvas.getContext('2d');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let width = 0;
        let height = 0;
        let dpr = 1;
        let mouseX = 0.5;
        let mouseY = 0.5;
        let targetX = 0.5;
        let targetY = 0.5;
        let rafId = null;

        const resize = () => {
            const rect = canvas.parentElement.getBoundingClientRect();
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = rect.width;
            height = rect.height;
            canvas.width = Math.max(1, Math.round(width * dpr));
            canvas.height = Math.max(1, Math.round(height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        // Layered ribbon configs mimicking shallow-depth-of-field studio voice waves
        const waves = [
            { y: 0.34, amp: 36, freq: 0.0022, speed: 0.22, phase: 0.0, alpha: 0.14, width: 1.2 },
            { y: 0.42, amp: 52, freq: 0.0017, speed: 0.17, phase: 1.4, alpha: 0.22, width: 1.4 },
            { y: 0.49, amp: 66, freq: 0.0026, speed: 0.28, phase: 2.8, alpha: 0.32, width: 1.6 },
            { y: 0.54, amp: 44, freq: 0.0031, speed: 0.19, phase: 4.1, alpha: 0.2, width: 1.1 },
            { y: 0.62, amp: 58, freq: 0.0019, speed: 0.15, phase: 5.2, alpha: 0.16, width: 1.2 },
            { y: 0.70, amp: 30, freq: 0.0028, speed: 0.24, phase: 3.3, alpha: 0.11, width: 1.0 },
        ];

        const drawWavePath = (w, t, xOffset, yShift, px, py) => {
            const baseY = height * w.y + yShift + (py - 0.5) * 26 * (0.4 + w.alpha);
            const steps = 88;
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
                const u = i / steps;
                const x = u * width + xOffset;
                // Smooth envelope tapering waves gently toward left/right edges
                const env = Math.sin(u * Math.PI);
                const focus = Math.exp(-Math.pow((u - (0.62 + (px - 0.5) * 0.2)) / 0.34, 2));
                const dy =
                    Math.sin(x * w.freq + t * w.speed + w.phase) * w.amp * (0.38 + 0.82 * focus) +
                    Math.cos(x * w.freq * 2.15 - t * w.speed * 0.7 + w.phase * 1.3) * w.amp * 0.34 * focus;
                const y = baseY + dy * (0.3 + 0.7 * env);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        };

        const render = (now) => {
            const t = now * 0.001;
            const light = root.getAttribute('data-theme') === 'light';
            mouseX += (targetX - mouseX) * 0.04;
            mouseY += (targetY - mouseY) * 0.04;

            ctx.clearRect(0, 0, width, height);

            // Subtle concentric optical lens rings centered behind the right side of the hero
            const cx = width * (0.72 + (mouseX - 0.5) * 0.04);
            const cy = height * (0.46 + (mouseY - 0.5) * 0.04);
            const maxR = Math.max(width, height) * 0.42;
            const ringCount = 5;

            for (let r = 1; r <= ringCount; r++) {
                const radius = maxR * (r / ringCount) * (0.94 + Math.sin(t * 0.35 + r * 0.9) * 0.03);
                const a = (light ? 0.075 : 0.065) * (1 - r / (ringCount + 2));
                ctx.lineWidth = 1;

                // Crisp monochrome ring
                ctx.strokeStyle = light ? `rgba(29, 29, 31, ${a})` : `rgba(242, 242, 244, ${a})`;
                ctx.beginPath();
                ctx.arc(cx, cy, radius, 0, Math.PI * 2);
                ctx.stroke();

                // Whisper-faint optical dispersion arcs on middle rings
                if (r === 2 || r === 4) {
                    ctx.strokeStyle = `rgba(255, 96, 128, ${light ? 0.08 : 0.065})`;
                    ctx.beginPath();
                    ctx.arc(cx - 2, cy, radius, -0.8 + t * 0.06, 1.1 + t * 0.06);
                    ctx.stroke();

                    ctx.strokeStyle = `rgba(112, 150, 255, ${light ? 0.09 : 0.075})`;
                    ctx.beginPath();
                    ctx.arc(cx + 2, cy, radius, Math.PI - 0.9 + t * 0.06, Math.PI + 1.0 + t * 0.06);
                    ctx.stroke();
                }
            }

            // Soft radial vignette glow behind the focal point
            const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.9);
            if (light) {
                glow.addColorStop(0, 'rgba(0, 0, 0, 0.045)');
                glow.addColorStop(0.55, 'rgba(112, 150, 255, 0.035)');
                glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
            } else {
                glow.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
                glow.addColorStop(0.5, 'rgba(112, 150, 255, 0.035)');
                glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
            }
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, width, height);

            // Acoustic wave ribbons with delicate chromatic edge split on the primary ribbon
            waves.forEach((w, idx) => {
                ctx.lineWidth = w.width;
                if (idx === 2) {
                    ctx.strokeStyle = `rgba(255, 96, 128, ${light ? 0.14 : 0.12})`;
                    drawWavePath(w, t, -1.5, -1, mouseX, mouseY);
                    ctx.strokeStyle = `rgba(112, 150, 255, ${light ? 0.15 : 0.13})`;
                    drawWavePath(w, t, 1.5, 1, mouseX, mouseY);
                }
                const tone = light ? '29, 29, 31' : '242, 242, 244';
                ctx.strokeStyle = `rgba(${tone}, ${w.alpha * (light ? 0.65 : 1)})`;
                drawWavePath(w, t, 0, 0, mouseX, mouseY);
            });

            if (!reduced) {
                rafId = requestAnimationFrame(render);
            }
        };

        resize();
        render(0);

        window.addEventListener('resize', () => {
            resize();
            if (reduced) render(0);
        });

        canvas.parentElement.addEventListener('pointermove', (e) => {
            const rect = canvas.parentElement.getBoundingClientRect();
            targetX = (e.clientX - rect.left) / (rect.width || 1);
            targetY = (e.clientY - rect.top) / (rect.height || 1);
        }, { passive: true });

        // Re-render immediately on theme switch when reduced motion is enabled
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                if (reduced) render(0);
            });
        }

        // Pause animation when hero scrolls offscreen to keep scrolling silky smooth
        if (!reduced && 'IntersectionObserver' in window) {
            const heroObs = new IntersectionObserver((entries) => {
                const visible = entries[0].isIntersecting;
                if (visible && rafId === null) {
                    rafId = requestAnimationFrame(render);
                } else if (!visible && rafId !== null) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
            }, { threshold: 0 });
            heroObs.observe(canvas.parentElement);
        }
    }
});
