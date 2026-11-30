import { refreshScrollTrigger } from './scrollAnimations.js';

export function initImageSliders() {
    const sliders = document.querySelectorAll('[data-image-slider]');
    if (!sliders.length) return;

    sliders.forEach((slider) => {
        const track = slider.querySelector('.image-slider-track');
        if (!track) return;

        const section = slider.closest('.media-section') || slider.parentElement;
        const prevBtn = section?.querySelector('.slider-arrow[data-dir="-1"]');
        const nextBtn = section?.querySelector('.slider-arrow[data-dir="1"]');

        let isDown = false;
        let startX = 0;
        let scrollStart = 0;
        let lastX = 0;
        let velocity = 0;
        let rafId = null;

        function stopInertia() {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        }

        function runInertia() {
            if (Math.abs(velocity) < 0.4) {
                rafId = null;
                return;
            }
            track.scrollLeft -= velocity;
            velocity *= 0.92;
            rafId = requestAnimationFrame(runInertia);
        }

        track.addEventListener('pointerdown', (event) => {
            // Keep native touch/pen swipe on mobile so vertical GSAP scroll stays unobstructed
            if (event.pointerType !== 'mouse' || event.button !== 0) return;

            stopInertia();
            isDown = true;
            startX = event.clientX;
            lastX = event.clientX;
            scrollStart = track.scrollLeft;
            velocity = 0;
            track.classList.add('is-dragging');
            track.setPointerCapture(event.pointerId);
        });

        track.addEventListener('pointermove', (event) => {
            if (!isDown) return;
            const dx = event.clientX - startX;
            velocity = event.clientX - lastX;
            lastX = event.clientX;
            track.scrollLeft = scrollStart - dx;
        });

        function endDrag(event) {
            if (!isDown) return;
            isDown = false;
            track.classList.remove('is-dragging');
            if (event && track.hasPointerCapture(event.pointerId)) {
                track.releasePointerCapture(event.pointerId);
            }
            runInertia();
        }

        track.addEventListener('pointerup', endDrag);
        track.addEventListener('pointercancel', endDrag);

        function stepScroll(direction) {
            stopInertia();
            const card = track.querySelector('.slider-card');
            const step = card ? card.offsetWidth * 1.5 : 420;
            track.scrollBy({ left: direction * step, behavior: 'smooth' });
        }

        prevBtn?.addEventListener('click', () => stepScroll(-1));
        nextBtn?.addEventListener('click', () => stepScroll(1));
    });

    window.addEventListener('load', () => refreshScrollTrigger(), { once: true });
}