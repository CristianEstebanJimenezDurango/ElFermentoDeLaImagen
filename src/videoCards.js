import { refreshScrollTrigger } from './scrollAnimations.js';

const ICONS = {
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"/></svg>',
    archive: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3h14a2 2 0 0 1 2 2v16l-9-4-9 4V5a2 2 0 0 1 2-2z"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M7 4v16M17 4v16M2 9h5M17 9h5M2 15h5M17 15h5"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 12h3l2.5-6 4 12 3-8 2 2H21"/></svg>'
};

function extractYouTubeId(input) {
    if (!input) return '';
    const match = input.match(
        /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|v\/|watch\?v=|shorts\/))([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : input.trim();
}

const VIDEO_COLLECTIONS = {
    'variacion-1': [
        {
            id: 'v1-01',
            title: 'Cortar rebanadas',
            meta: '00:46 · Registro 01',
            color: '#6b2441',
            youtubeId: 'KsYj6p4l_xw',
            previewVideo: '',
            poster: '',
            icon: ICONS.spark
        },
        {
            id: 'v1-02',
            title: 'Cortar cuadritos',
            meta: '00:32 · Registro 02',
            color: '#971b45',
            youtubeId: 'Oulkgh0e-zw',
            previewVideo: '',
            poster: '',
            icon: ICONS.archive
        },
        {
            id: 'v1-03',
            title: 'Proceso de maceración',
            meta: '01:04 · Registro 03',
            color: '#4a152b',
            youtubeId: '3OaHSuMWk0o',
            previewVideo: '',
            poster: '',
            icon: ICONS.film
        }
    ],

    'variacion-2': [
        {
            id: 'v1-01',
            title: '',
            meta: '03:13 · Registro 01',
            color: '#6b2441',
            youtubeId: '-mTMcEJQa0c',
            previewVideo: '',
            poster: '',
            icon: ICONS.spark
        },
        {
            id: 'v1-02',
            title: '',
            meta: '08:28 · Registro 02',
            color: '#971b45',
            youtubeId: '6b8Admb-GvA',
            previewVideo: '',
            poster: '',
            icon: ICONS.archive
        },
        {
            id: 'v1-03',
            title: '',
            meta: '10:07 · Registro 03',
            color: '#4a152b',
            youtubeId: 'C1wwzlElemA',
            previewVideo: '',
            poster: '',
            icon: ICONS.film
        },
        {
            id: 'v1-04',
            title: '',
            meta: '26:16 · Registro 04',
            color: '#4a152b',
            youtubeId: 'vnJ3xvfp8II',
            previewVideo: '',
            poster: '',
            icon: ICONS.wave
        },
        {
            id: 'v1-05',
            title: '',
            meta: '06:52 · Registro 05',
            color: '#4a152b',
            youtubeId: '1cDitBUsRSM',
            previewVideo: '',
            poster: '',
            icon: ICONS.spark
        }
    ],

    'variacion-3': [
        {
            id: 'v1-01',
            title: '',
            meta: '03:13 · Registro 01',
            color: '#6b2441',
            youtubeId: '9ruD6bXYiJU',
            previewVideo: '',
            poster: '',
            icon: ICONS.spark
        },
        {
            id: 'v1-02',
            title: '',
            meta: '08:28 · Registro 02',
            color: '#971b45',
            youtubeId: 'a-n3BXZ5NpI',
            previewVideo: '',
            poster: '',
            icon: ICONS.archive
        },
        {
            id: 'v1-03',
            title: '',
            meta: '10:07 · Registro 03',
            color: '#4a152b',
            youtubeId: '-Yfh-4fBU5E',
            previewVideo: '',
            poster: '',
            icon: ICONS.film
        },
        {
            id: 'v1-04',
            title: '',
            meta: '26:16 · Registro 04',
            color: '#4a152b',
            youtubeId: 'ifXA0N1ZXD4',
            previewVideo: '',
            poster: '',
            icon: ICONS.wave
        },
        {
            id: 'v1-05',
            title: '',
            meta: '06:52 · Registro 05',
            color: '#4a152b',
            youtubeId: 'YO-zwrS9GPE',
            previewVideo: '',
            poster: '',
            icon: ICONS.spark
        }
    ],

    'itinerancia-1': [
        {
            id: 'v1-01',
            title: '',
            meta: '03:13 · Registro 01',
            color: '#6b2441',
            youtubeId: 'UnoaN5EEqBM',
            previewVideo: '',
            poster: '',
            icon: ICONS.spark
        }
    ],

    'itinerancia-2': [
        {
            id: 'v1-01',
            title: '',
            meta: '03:13 · Registro 01',
            color: '#6b2441',
            youtubeId: 'MQgfUIpLM04',
            previewVideo: '',
            poster: '',
            icon: ICONS.spark
        }
    ],

    'itinerancia-3': [
        {
            id: 'v1-01',
            title: '',
            meta: '03:13 · Registro 01',
            color: '#6b2441',
            youtubeId: 'Rvx8MUG80ps',
            previewVideo: '',
            poster: '',
            icon: ICONS.spark
        },
        {
            id: 'v1-02',
            title: '',
            meta: '08:28 · Registro 02',
            color: '#971b45',
            youtubeId: 'PF35ardTXvY',
            previewVideo: '',
            poster: '',
            icon: ICONS.archive
        }
    ],

    'itinerancia-5': [
        {
            id: 'v1-01',
            title: '',
            meta: '03:13 · Registro 01',
            color: '#6b2441',
            youtubeId: '4TXN-3-ltzc',
            previewVideo: '',
            poster: '',
            icon: ICONS.spark
        },
        {
            id: 'v1-02',
            title: '',
            meta: '00:42 · Registro 02',
            color: '#971b45',
            youtubeId: 'wfFH2jMoH5o',
            previewVideo: '',
            poster: '',
            icon: ICONS.archive
        },
        {
            id: 'v1-03',
            title: '',
            meta: '02:37 · Registro 03',
            color: '#4a152b',
            youtubeId: 'mhygW6ZiH5Y',
            previewVideo: '',
            poster: '',
            icon: ICONS.film
        }
    ],

    'itinerancia-6': [
        {
            id: 'v1-01',
            title: '',
            meta: '00:16 · Registro 01',
            color: '#6b2441',
            youtubeId: 'z1SrqvnvhN0',
            previewVideo: '',
            poster: '',
            icon: ICONS.spark
        },
        {
            id: 'v1-02',
            title: '',
            meta: '00:13 · Registro 02',
            color: '#971b45',
            youtubeId: '-Ba1AgPWfj4',
            previewVideo: '',
            poster: '',
            icon: ICONS.archive
        },
        {
            id: 'v1-03',
            title: '',
            meta: '02:16 · Registro 03',
            color: '#4a152b',
            youtubeId: 'g68VjwCG3v8',
            previewVideo: '',
            poster: '',
            icon: ICONS.film
        },
        {
            id: 'v1-04',
            title: '',
            meta: '26:16 · Registro 04',
            color: '#4a152b',
            youtubeId: 'PWin1zxFvUU',
            previewVideo: '',
            poster: '',
            icon: ICONS.wave
        },
        {
            id: 'v1-05',
            title: '',
            meta: '00:58 · Registro 05',
            color: '#4a152b',
            youtubeId: 'LKV776b_zGs',
            previewVideo: '',
            poster: '',
            icon: ICONS.spark
        }
    ]

    // Add 'variacion-2', 'variacion-3', 'itinerancia-1', etc. with any number of videos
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
              controls: ['play-large', 'play', 'progress', 'current-time', 'duration', 'mute', 'volume', 'fullscreen'],
              youtube: {
                  noCookie: true,
                  rel: 0,
                  showinfo: 0,
                  modestbranding: 1
              }
          })
        : null;

    const previewObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                const vid = entry.target;
                if (entry.isIntersecting) {
                    if (!vid.src && vid.dataset.src) {
                        vid.src = vid.dataset.src;
                    }
                    vid.play().catch(() => {});
                } else {
                    vid.pause();
                }
            });
        },
        { rootMargin: '250px 0px' }
    );

    function pauseAllPreviews() {
        document.querySelectorAll('.card-video-bg video').forEach((vid) => vid.pause());
    }

    function resumeVisiblePreviews() {
        document.querySelectorAll('.card-video-bg video').forEach((vid) => {
            if (vid.src) vid.play().catch(() => {});
        });
    }

    function openVideoModal(card) {
        const cleanId = extractYouTubeId(card.youtubeId);
        if (!playerModal || !player || !cleanId) return;

        pauseAllPreviews();
        document.documentElement.style.setProperty('--active-accent', card.color);
        if (modalTitle) {
            modalTitle.textContent = `${card.title} — ${card.meta}`;
        }

        player.source = {
            type: 'video',
            title: card.title,
            sources: [
                {
                    src: cleanId,
                    provider: 'youtube'
                }
            ]
        };

        playerModal.classList.add('open');
        player.play().catch(() => {});
    }

    function closeVideoModal() {
        if (!playerModal) return;
        if (player) {
            player.stop();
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

    function buildCardMedia(card) {
        const cleanId = extractYouTubeId(card.youtubeId);
        const fallbackPoster = cleanId ? `https://i.ytimg.com/vi/${cleanId}/hqdefault.jpg` : '';
        const posterSrc = card.poster || fallbackPoster;

        if (card.previewVideo) {
            return `
                <div class="card-video-bg">
                    <video data-src="${card.previewVideo}" poster="${posterSrc}" loop muted playsinline preload="none"></video>
                </div>
            `;
        }
        if (posterSrc) {
            return `
                <div class="card-video-bg">
                    <img src="${posterSrc}" alt="" loading="lazy">
                </div>
            `;
        }
        return `<div class="card-video-bg"></div>`;
    }

    showcases.forEach((container) => {
        const key = container.dataset.videoShowcase;
        const cards = VIDEO_COLLECTIONS[key] || DEFAULT_COLLECTION;
        let activeId = null;

        container.innerHTML = `<div class="vc-grid" data-count="${cards.length}"></div>`;
        const cardsGrid = container.querySelector('.vc-grid');

        cardsGrid.innerHTML = cards
            .map(
                (card) => `
                <article class="vc-card" data-id="${card.id}" tabindex="0" role="button" aria-label="Reproducir ${card.title}" style="--card-color: ${card.color};">
                    ${buildCardMedia(card)}
                    <div class="vc-card-top">
                        <div class="vc-card-icon">${card.icon}</div>
                        <span class="vc-play-badge" aria-hidden="true">&#9654;</span>
                    </div>
                    <div class="vc-card-bottom">
                        <h4 class="vc-card-title">${card.title}</h4>
                        <p class="vc-card-meta">${card.meta}</p>
                    </div>
                </article>
            `
            )
            .join('');

        cardsGrid.querySelectorAll('.vc-card').forEach((el) => {
            const vid = el.querySelector('.card-video-bg video');
            if (vid) {
                vid.muted = true;
                vid.loop = true;
                vid.playsInline = true;
                previewObserver.observe(vid);

                el.addEventListener('mouseenter', () => {
                    if (!vid.src && vid.dataset.src) {
                        vid.src = vid.dataset.src;
                    }
                    vid.play().catch(() => {});
                });

                el.addEventListener('mouseleave', () => {
                    vid.currentTime = 0;
                });
            }

            const playCard = () => {
                const chosen = cards.find((c) => c.id === el.dataset.id);
                if (!chosen) return;

                activeId = chosen.id;
                cardsGrid.querySelectorAll('.vc-card').forEach((cardEl) => {
                    cardEl.classList.toggle('is-active', cardEl.dataset.id === activeId);
                });

                openVideoModal(chosen);
            };

            el.addEventListener('click', playCard);
            el.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    playCard();
                }
            });
        });

        requestAnimationFrame(() => refreshScrollTrigger());
    });
}