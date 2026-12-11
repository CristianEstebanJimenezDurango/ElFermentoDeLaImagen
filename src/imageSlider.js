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

        const initialIndex = Math.floor(cards.length / 2);
        let activeIndex = initialIndex;
        let axisRafId = null;
        let hoverRafId = null;
        let swipeTimerId = null;
        let isProgrammaticScroll = false;
        let programmaticTimerId = null;
        let hoverLockUntil = 0;
        let lastPointerX = null;
        let lastPointerY = null;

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

        function centerActiveSlide(index, prevIndex = index, instant = false) {
            const styles = getComputedStyle(track);
            const paddingLeft = parseFloat(styles.paddingLeft) || 0;
            const gap = parseFloat(styles.gap) || 0;

            const sampleInactive = cards.find((_, i) => i !== index && i !== prevIndex);
            const slitWidth = sampleInactive ? sampleInactive.offsetWidth : 24;
            const expandedCard = cards[prevIndex] || cards[index];
            const expandedWidth = expandedCard ? expandedCard.offsetWidth : slitWidth;

            const totalTrackWidth =
                paddingLeft * 2 +
                (cards.length - 1) * (slitWidth + gap) +
                expandedWidth;

            if (totalTrackWidth <= track.clientWidth) {
                track.scrollLeft = 0;
                return;
            }

            const finalCardCenter =
                paddingLeft + index * (slitWidth + gap) + expandedWidth / 2;
            const maxScroll = Math.max(0, totalTrackWidth - track.clientWidth);
            const targetLeft = Math.min(
                maxScroll,
                Math.max(0, finalCardCenter - track.clientWidth / 2)
            );

            isProgrammaticScroll = true;
            clearTimeout(programmaticTimerId);
            programmaticTimerId = setTimeout(() => {
                isProgrammaticScroll = false;
            }, 520);

            track.scrollTo({
                left: targetLeft,
                behavior: instant ? 'auto' : 'smooth'
            });
        }

        function setActive(index, { syncScroll = true, instant = false, lockHoverMs = 0 } = {}) {
            const clamped = (index + cards.length) % cards.length;
            if (clamped === activeIndex && !syncScroll) return;

            const prevIndex = activeIndex;
            activeIndex = clamped;

            if (lockHoverMs > 0) {
                hoverLockUntil = performance.now() + lockHoverMs;
            }

            cards.forEach((card, i) => {
                const isCurrent = i === activeIndex;
                card.classList.toggle('is-active', isCurrent);
                card.setAttribute('aria-current', isCurrent ? 'true' : 'false');
            });

            if (syncScroll) {
                centerActiveSlide(activeIndex, prevIndex, instant);
            }

            trackTransition();
        }

        track.addEventListener(
            'pointermove',
            (event) => {
                if (event.pointerType === 'mouse') {
                    lastPointerX = event.clientX;
                    lastPointerY = event.clientY;
                }
            },
            { passive: true }
        );

        cards.forEach((card, index) => {
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');

            card.addEventListener('pointerenter', (event) => {
                if (event.pointerType !== 'mouse' || activeIndex === index) return;
                if (performance.now() < hoverLockUntil) return;

                // Ignore synthetic pointerenter caused by card width reflow when the mouse hasn't moved
                if (
                    lastPointerX !== null &&
                    Math.hypot(event.clientX - lastPointerX, event.clientY - lastPointerY) < 2
                ) {
                    return;
                }

                if (hoverRafId) cancelAnimationFrame(hoverRafId);
                hoverRafId = requestAnimationFrame(() => {
                    setActive(index, { syncScroll: true, lockHoverMs: 260 });
                    hoverRafId = null;
                });
            });

            card.addEventListener('click', () => {
                setActive(index, { syncScroll: true, lockHoverMs: 450 });
            });

            card.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setActive(index, { syncScroll: true, lockHoverMs: 450 });
                }
            });
        });

        prevBtn?.addEventListener('click', () => {
            setActive(activeIndex - 1, { syncScroll: true, lockHoverMs: 450 });
        });

        nextBtn?.addEventListener('click', () => {
            setActive(activeIndex + 1, { syncScroll: true, lockHoverMs: 450 });
        });

        track.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                setActive(activeIndex + 1, { syncScroll: true, lockHoverMs: 450 });
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                setActive(activeIndex - 1, { syncScroll: true, lockHoverMs: 450 });
            }
        });

        track.addEventListener(
            'scroll',
            () => {
                positionAxis();
                if (window.innerWidth > 768 || isProgrammaticScroll) return;

                clearTimeout(swipeTimerId);
                swipeTimerId = setTimeout(() => {
                    const viewportCenter = track.scrollLeft + track.clientWidth / 2;
                    let closestIdx = activeIndex;
                    let minDistance = Infinity;

                    cards.forEach((card, idx) => {
                        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
                        const dist = Math.abs(cardCenter - viewportCenter);
                        if (dist < minDistance) {
                            minDistance = dist;
                            closestIdx = idx;
                        }
                    });

                    setActive(closestIdx, { syncScroll: true });
                }, 140);
            },
            { passive: true }
        );

        window.addEventListener('resize', () => {
            centerActiveSlide(activeIndex, activeIndex, true);
            positionAxis();
        });

        cards[initialIndex].classList.add('is-active');
        cards[initialIndex].setAttribute('aria-current', 'true');
        requestAnimationFrame(() => {
            centerActiveSlide(initialIndex, initialIndex, true);
            positionAxis();
        });
    });
}
