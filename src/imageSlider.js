export function initImageSliders() {
    const sliders = document.querySelectorAll('[data-image-slider]');

    // Pre-decode images in the background before the user scrolls into the slider
    const decodeObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                observer.unobserve(entry.target);

                entry.target.querySelectorAll('img').forEach((img) => {
                    if (typeof img.decode === 'function') {
                        img.decode().catch(() => {});
                    }
                });
            });
        },
        { rootMargin: '600px 0px' }
    );

    sliders.forEach((slider) => {
        const track = slider.querySelector('.image-slider-track');
        if (!track) return;

        const cards = Array.from(track.querySelectorAll('.slider-card'));
        if (!cards.length) return;

        decodeObserver.observe(slider);

        const axis = document.createElement('span');
        axis.className = 'slit-axis';
        axis.setAttribute('aria-hidden', 'true');
        slider.appendChild(axis);

        const section = slider.closest('.media-section') || slider.parentElement;
        const prevBtn = section?.querySelector('.slider-arrow[data-dir="-1"]');
        const nextBtn = section?.querySelector('.slider-arrow[data-dir="1"]');

        let activeIndex = 0;
        let axisRafId = null;
        let hoverRafId = null;

        function positionAxis() {
            const activeCard = cards[activeIndex];
            if (!activeCard) return;

            const centerX =
                track.offsetLeft +
                activeCard.offsetLeft -
                track.scrollLeft +
                activeCard.offsetWidth / 2;

            axis.style.transform = `translate3d(${centerX.toFixed(1)}px, 0, 0)`;
        }

        function trackTransition(duration = 440) {
            if (axisRafId) cancelAnimationFrame(axisRafId);
            const start = performance.now();

            function step(now) {
                positionAxis();
                if (now - start < duration) {
                    axisRafId = requestAnimationFrame(step);
                } else {
                    axisRafId = null;
                }
            }

            axisRafId = requestAnimationFrame(step);
        }

        function setActive(index, { scrollMobile = false } = {}) {
            const clamped = (index + cards.length) % cards.length;
            if (clamped === activeIndex && !scrollMobile) return;

            activeIndex = clamped;

            cards.forEach((card, i) => {
                const isCurrent = i === activeIndex;
                card.classList.toggle('is-active', isCurrent);
                card.setAttribute('aria-current', isCurrent ? 'true' : 'false');
            });

            if (scrollMobile && window.innerWidth <= 768) {
                cards[activeIndex].scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                    inline: 'center'
                });
            }

            trackTransition();
        }

        cards.forEach((card, index) => {
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');

            // Coalesce fast cursor sweeps across thin slices to 1 update per frame
            card.addEventListener('pointerenter', (event) => {
                if (event.pointerType !== 'mouse' || activeIndex === index) return;
                if (hoverRafId) cancelAnimationFrame(hoverRafId);
                hoverRafId = requestAnimationFrame(() => {
                    setActive(index);
                    hoverRafId = null;
                });
            });

            card.addEventListener('click', () => {
                setActive(index, { scrollMobile: true });
            });

            card.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setActive(index, { scrollMobile: true });
                }
            });
        });

        prevBtn?.addEventListener('click', () => {
            setActive(activeIndex - 1, { scrollMobile: true });
        });

        nextBtn?.addEventListener('click', () => {
            setActive(activeIndex + 1, { scrollMobile: true });
        });

        track.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                setActive(activeIndex + 1, { scrollMobile: true });
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                setActive(activeIndex - 1, { scrollMobile: true });
            }
        });

        track.addEventListener('scroll', positionAxis, { passive: true });
        window.addEventListener('resize', positionAxis);

        cards[0].classList.add('is-active');
        cards[0].setAttribute('aria-current', 'true');
        requestAnimationFrame(positionAxis);
    });
}