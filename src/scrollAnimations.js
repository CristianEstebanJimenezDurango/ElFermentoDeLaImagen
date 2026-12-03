import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let refreshTimer = null;
let isRefreshing = false;

export function refreshScrollTrigger() {
    if (isRefreshing) return;

    if (refreshTimer) {
        window.clearTimeout(refreshTimer);
    }

    refreshTimer = window.setTimeout(() => {
        isRefreshing = true;
        ScrollTrigger.refresh();
        requestAnimationFrame(() => {
            isRefreshing = false;
        });
    }, 80);
}

export function initScrollAnimations() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());

    const sections = gsap.utils.toArray('main > section');

    sections.forEach((section, index) => {
        // Strict ascending stacking order so each incoming section covers the previous one
        section.style.zIndex = String(index + 1);

        // Leave the final section (#creditos-contacto) unpinned at the end of the page
        if (index === sections.length - 1) return;

        const stage = section.querySelector('.scroll-stage');
        if (!stage) return;

        gsap.fromTo(
            stage,
            {
                scale: 1,
                rotation: 0,
                opacity: 1
            },
            {
                scale: 0.94,
                rotation: -1.5,
                opacity: 0,
                ease: 'none',
                scrollTrigger: {
                    trigger: section,
                    start: 'bottom bottom',
                    end: () => `+=${window.innerHeight}`,
                    pin: true,
                    pinSpacing: false,
                    scrub: true,
                    invalidateOnRefresh: true,
                    onRefresh: (self) => {
                        if (self.pinSpacer) {
                            self.pinSpacer.style.zIndex = String(index + 1);
                        }
                    }
                }
            }
        );
    });

    if ('ResizeObserver' in window) {
        const resizeObserver = new ResizeObserver(() => {
            refreshScrollTrigger();
        });

        sections.forEach((section) => {
            const stage = section.querySelector('.scroll-stage');
            if (stage) resizeObserver.observe(stage);
        });
    }

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            refreshScrollTrigger();
        });
    }

    document.querySelectorAll('main img').forEach((img) => {
        if (!img.complete) {
            img.addEventListener('load', refreshScrollTrigger, { once: true });
            img.addEventListener('error', refreshScrollTrigger, { once: true });
        }
    });

    window.addEventListener('load', refreshScrollTrigger, { once: true });

    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;

        const targetId = link.getAttribute('href').slice(1);
        if (!targetId) return;

        const targetEl = document.getElementById(targetId);
        if (!targetEl) return;

        event.preventDefault();
        const anchor = targetEl.parentElement?.classList.contains('pin-spacer')
            ? targetEl.parentElement
            : targetEl;

        anchor.scrollIntoView({ behavior: 'smooth' });
    });

    refreshScrollTrigger();
}