export function initIntroOutroVideos() {
    const introScreen = document.getElementById('intro-video-screen');
    const introVideo = document.getElementById('intro-video');
    const bgVideo = document.getElementById('bg-loop-video');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function startBgVideo() {
        if (!bgVideo || reducedMotion) return;
        bgVideo.loop = true;
        bgVideo.play().catch(() => {});
    }

    function closeIntro() {
        document.body.classList.remove('intro-locked');

        if (introVideo) {
            introVideo.pause();
        }
        startBgVideo();

        if (!introScreen || introScreen.classList.contains('is-hidden')) return;
        introScreen.classList.add('is-hidden');

        window.setTimeout(() => {
            introScreen.remove();
        }, 650);
    }

    window.__closeIntroVideo = closeIntro;

    if (introScreen && introVideo) {
        if (reducedMotion) {
            closeIntro();
        } else {
            document.body.classList.add('intro-locked');
            introVideo.loop = true;
            introVideo.play().catch(() => {});
        }
    } else {
        startBgVideo();
    }

    document.addEventListener('click', (event) => {
        if (event.target.closest('#skip-intro-btn')) {
            event.preventDefault();
            closeIntro();
            return;
        }

        const soundBtn = event.target.closest('#intro-sound-btn');
        if (soundBtn && introVideo) {
            introVideo.muted = !introVideo.muted;
            const unmuted = !introVideo.muted;
            soundBtn.textContent = unmuted ? 'Silenciar' : 'Activar sonido';
            soundBtn.setAttribute('aria-pressed', String(unmuted));
        }
    });

    document.addEventListener('keydown', (event) => {
        if (
            event.key === 'Escape' &&
            introScreen &&
            document.body.contains(introScreen) &&
            !introScreen.classList.contains('is-hidden')
        ) {
            closeIntro();
        }
    });

    // Pause ambient background video while Plyr modal is open
    const playerModal = document.getElementById('playerModal');
    if (playerModal && bgVideo) {
        const modalObserver = new MutationObserver(() => {
            if (playerModal.classList.contains('open')) {
                bgVideo.pause();
            } else if (!introScreen || !document.body.contains(introScreen)) {
                startBgVideo();
            }
        });
        modalObserver.observe(playerModal, { attributes: true, attributeFilter: ['class'] });
    }
}