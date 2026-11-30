import { refreshScrollTrigger } from './scrollAnimations.js';

const ICONS = {
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"/></svg>',
    archive: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3h14a2 2 0 0 1 2 2v16l-9-4-9 4V5a2 2 0 0 1 2-2z"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M7 4v16M17 4v16M2 9h5M17 9h5M2 15h5M17 15h5"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 12h3l2.5-6 4 12 3-8 2 2H21"/></svg>'
};

// Replace video/poster paths with your local files inside public/videos/ and public/images/
const VIDEO_COLLECTIONS = {
    'variacion-1': [
        {
            id: 'v1-01',
            title: 'Cortar rebanadas',
            meta: '00:46 · Registro 01',
            color: '#6b2441',
            video: '/videos/Variacion1/VID_20251007_182928.mp4',
            poster: '/images/Variacion1/Images/IMG_7347.jpg',
            icon: ICONS.film
        },
        {
            id: 'v1-02',
            title: 'Cortar cuadritos',
            meta: '00:32 · Registro 02',
            color: '#971b45',
            video: '/videos/Variacion1/VID_20251007_193634-001.mp4',
            poster: '/images/Variacion1/Images/IMG_7367.jpg',
            icon: ICONS.film
        },
        {
            id: 'v1-03',
            title: 'Proceso de maceración',
            meta: '01:04 · Registro 03',
            color: '#4a152b',
            video: '/videos/Variacion1/VID_20251007_194620.mp4',
            poster: '/images/Variacion1/Images/IMG_7377.jpg',
            icon: ICONS.film
        }
    ],

    'variacion-2': [
        {
            id: 'v1-01',
            title: 'Cortar rebanadas',
            meta: '00:46 · Registro 01',
            color: '#6b2441',
            video: '/videos/Variacion2/VID_20251118_185109.mp4',
            poster: '/images/Variacion1/Images/IMG_7347.jpg',
            icon: ICONS.film
        },
        {
            id: 'v1-02',
            title: 'Cortar cuadritos',
            meta: '00:32 · Registro 02',
            color: '#971b45',
            video: '/videos/Variacion2/VID_20251118_192635.mp4',
            poster: '/images/Variacion1/Images/IMG_7367.jpg',
            icon: ICONS.film
        },
        {
            id: 'v1-03',
            title: 'Proceso de maceración',
            meta: '01:04 · Registro 03',
            color: '#4a152b',
            video: '/videos/Variacion2/VID_20251118_194131.mp4',
            poster: '/images/Variacion1/Images/IMG_7377.jpg',
            icon: ICONS.film
        },
        {
            id: 'v1-04',
            title: 'Proceso de maceración',
            meta: '01:04 · Registro 04',
            color: '#4a152b',
            video: '/videos/Variacion2/VID_20251118_200757.mp4',
            poster: '/images/Variacion1/Images/IMG_7377.jpg',
            icon: ICONS.film
        },
        {
            id: 'v1-05',
            title: 'Proceso de maceración',
            meta: '01:04 · Registro 05',
            color: '#4a152b',
            video: '/videos/Variacion2/VID_20251118_210329.mp4',
            poster: '/images/Variacion1/Images/IMG_7377.jpg',
            icon: ICONS.film
        }
    ],

    'variacion-3': [
        {
            id: 'v1-01',
            title: 'Cortar rebanadas',
            meta: '00:46 · Registro 01',
            color: '#6b2441',
            video: '/videos/Variacion3/VID_20251126_172006.mp4',
            poster: '/images/Variacion1/Images/IMG_7347.jpg',
            icon: ICONS.film
        },
        {
            id: 'v1-02',
            title: 'Cortar cuadritos',
            meta: '00:32 · Registro 02',
            color: '#971b45',
            video: '/videos/Variacion3/VID_20251126_173227.mp4',
            poster: '/images/Variacion1/Images/IMG_7367.jpg',
            icon: ICONS.film
        },
        {
            id: 'v1-03',
            title: 'Proceso de maceración',
            meta: '01:04 · Registro 03',
            color: '#4a152b',
            video: '/videos/Variacion3/VID_20251126_203620.mp4',
            poster: '/images/Variacion1/Images/IMG_7377.jpg',
            icon: ICONS.film
        },
        {
            id: 'v1-04',
            title: 'Proceso de maceración',
            meta: '01:04 · Registro 04',
            color: '#4a152b',
            video: '/videos/Variacion3/Video Proceso.mp4',
            poster: '/images/Variacion1/Images/IMG_7377.jpg',
            icon: ICONS.film
        },
        {
            id: 'v1-05',
            title: 'Proceso de maceración',
            meta: '01:04 · Registro 05',
            color: '#4a152b',
            video: '/videos/Variacion3/VID_20251126_184354.mp4',
            poster: '/images/Variacion1/Images/IMG_7377.jpg',
            icon: ICONS.film
        }
    ]
    // Add 'variacion-2', 'variacion-3', 'itinerancia-1', etc. here with their own arrays
};

const DEFAULT_COLLECTION = VIDEO_COLLECTIONS['variacion-1'];

export function initVideoCards() {
    const showcases = document.querySelectorAll('[data-video-showcase]');
    if (!showcases.length) return;

    const playerModal = document.getElementById('playerModal');
    const modalTitle = document.getElementById('modalTitle');
    const closePlayerBtn = document.getElementById('closePlayer');
    const videoEl = document.getElementById('plyrVideo');

    const player = window.Plyr && videoEl
        ? new window.Plyr(videoEl, {
              controls: ['play-large', 'play', 'progress', 'current-time', 'duration', 'mute', 'volume', 'settings', 'fullscreen']
          })
        : null;

    const instances = [];

    function pauseAllPreviews() {
        document.querySelectorAll('.card-video-bg video').forEach((vid) => vid.pause());
    }

    function resumeVisiblePreviews() {
        instances.forEach((instance) => instance.render());
    }

    function openVideoModal(card) {
        if (!playerModal || !videoEl) return;
        pauseAllPreviews();
        document.documentElement.style.setProperty('--active-accent', card.color);
        if (modalTitle) {
            modalTitle.textContent = `${card.title} — ${card.meta}`;
        }

        if (player) {
            player.source = {
                type: 'video',
                title: card.title,
                poster: card.poster,
                sources: [{ src: card.video, type: 'video/mp4' }]
            };
            playerModal.classList.add('open');
            player.play().catch(() => {});
        } else {
            videoEl.src = card.video;
            videoEl.poster = card.poster;
            playerModal.classList.add('open');
            videoEl.play().catch(() => {});
        }
    }

    function closeVideoModal() {
        if (!playerModal) return;
        if (player) {
            player.stop();
        } else if (videoEl) {
            videoEl.pause();
        }
        playerModal.classList.remove('open');
        resumeVisiblePreviews();
    }

    closePlayerBtn?.addEventListener('click', closeVideoModal);
    playerModal?.addEventListener('click', (event) => {
        if (event.target === playerModal) closeVideoModal();
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && playerModal?.classList.contains('open')) {
            closeVideoModal();
        }
    });

    showcases.forEach((container) => {
        const key = container.dataset.videoShowcase;
        const cards = VIDEO_COLLECTIONS[key] || DEFAULT_COLLECTION;
        let activeId = null;

        container.innerHTML = `
            <div class="vc-stack">
                <div class="vc-expanded-slot"></div>
                <div class="vc-grid"></div>
            </div>
        `;

        const expandedSlot = container.querySelector('.vc-expanded-slot');
        const cardsGrid = container.querySelector('.vc-grid');

        function bindPreviewPlayback(scopeEl) {
            const vid = scopeEl.querySelector('.card-video-bg video');
            if (!vid) return;

            vid.muted = true;
            vid.loop = true;
            vid.playsInline = true;
            vid.play().catch(() => {});

            scopeEl.addEventListener('mouseenter', () => {
                vid.play().catch(() => {});
            });

            scopeEl.addEventListener('mouseleave', () => {
                if (!scopeEl.classList.contains('vc-expanded-card')) {
                    vid.currentTime = 0;
                }
            });
        }

        function render() {
            const activeCard = cards.find((c) => c.id === activeId) || null;
            const secondaryCards = activeId ? cards.filter((c) => c.id !== activeId) : cards;

            if (activeCard) {
                expandedSlot.innerHTML = `
                    <article class="vc-expanded-card" style="--card-color: ${activeCard.color};">
                        <div class="card-video-bg">
                            <video src="${activeCard.video}" poster="${activeCard.poster}" autoplay loop muted playsinline preload="metadata"></video>
                        </div>
                        <div class="vc-expanded-top">
                            <div class="vc-icon-circle">${activeCard.icon}</div>
                            <button type="button" class="vc-pill-btn vc-collapse-btn" aria-label="Contraer tarjeta">
                                Contraer
                            </button>
                        </div>
                        <div class="vc-expanded-bottom">
                            <div class="vc-text-group">
                                <h4 class="vc-expanded-title">${activeCard.title}</h4>
                                <p class="vc-expanded-meta">${activeCard.meta}</p>
                            </div>
                            <button type="button" class="vc-pill-btn vc-pill-btn--play" aria-label="Reproducir ${activeCard.title}">
                                Reproducir &#9654;
                            </button>
                        </div>
                    </article>
                `;

                const expandedEl = expandedSlot.querySelector('.vc-expanded-card');
                bindPreviewPlayback(expandedEl);

                expandedSlot.querySelector('.vc-collapse-btn').addEventListener('click', (event) => {
                    event.stopPropagation();
                    activeId = null;
                    render();
                    requestAnimationFrame(() => refreshScrollTrigger());
                });

                expandedSlot.querySelector('.vc-pill-btn--play').addEventListener('click', (event) => {
                    event.stopPropagation();
                    openVideoModal(activeCard);
                });
            } else {
                expandedSlot.innerHTML = '';
            }

            cardsGrid.classList.toggle('is-compact', Boolean(activeId));
            cardsGrid.innerHTML = secondaryCards
                .map(
                    (card) => `
                    <article class="vc-mini-card" data-id="${card.id}" tabindex="0" role="button" aria-label="Expandir ${card.title}" style="--card-color: ${card.color};">
                        <div class="card-video-bg">
                            <video src="${card.video}" poster="${card.poster}" autoplay loop muted playsinline preload="metadata"></video>
                        </div>
                        <div class="vc-mini-top">
                            <div class="vc-mini-icon">${card.icon}</div>
                            <span class="vc-more-dot" aria-hidden="true">&bull;&bull;&bull;</span>
                        </div>
                        <div class="vc-mini-bottom">
                            <h4 class="vc-mini-title">${card.title}</h4>
                            <p class="vc-mini-meta">${card.meta}</p>
                        </div>
                    </article>
                `
                )
                .join('');

            cardsGrid.querySelectorAll('.vc-mini-card').forEach((el) => {
                bindPreviewPlayback(el);

                const selectCard = (event) => {
                    event.stopPropagation();
                    activeId = el.dataset.id;
                    render();
                    requestAnimationFrame(() => refreshScrollTrigger());
                };

                el.addEventListener('click', selectCard);
                el.addEventListener('keydown', (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        selectCard(event);
                    }
                });
            });
        }

        container.addEventListener('click', (event) => {
            if (event.target === container || event.target === cardsGrid) {
                if (activeId) {
                    activeId = null;
                    render();
                    requestAnimationFrame(() => refreshScrollTrigger());
                }
            }
        });

        instances.push({ render });
        render();
    });
}