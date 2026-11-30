import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initScrollAnimations() {
    const stages = gsap.utils.toArray('main section .scroll-stage');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(stages, { rotate: 0, opacity: 1 });
        return;
    }

    const sections = gsap.utils.toArray('main section');
    const entryAngle = window.innerWidth <= 768 ? 4 : 10;

    sections.forEach((section, index) => {
        const stage = section.querySelector('.scroll-stage');
        if (!stage) return;

        gsap.set(section, { zIndex: index + 1 });

        if (index > 0) {
            gsap.fromTo(
                stage,
                { rotate: entryAngle },
                {
                    rotate: 0,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: section,
                        start: 'top bottom',
                        end: 'top 25%',
                        scrub: true
                    }
                }
            );
        } else {
            gsap.set(stage, { rotate: 0 });
        }

        if (index !== sections.length - 1) {
            const nextSection = sections[index + 1];

            ScrollTrigger.create({
                trigger: section,
                start: 'bottom bottom',
                end: 'bottom top',
                pin: true,
                pinSpacing: false,
                invalidateOnRefresh: true
            });

            gsap.to(stage, {
                opacity: 0,
                ease: 'none',
                scrollTrigger: {
                    trigger: nextSection,
                    start: 'top bottom',
                    end: 'top 25%',
                    scrub: true
                }
            });
        }
    });
}

export function refreshScrollTrigger() {
    ScrollTrigger.refresh();
}