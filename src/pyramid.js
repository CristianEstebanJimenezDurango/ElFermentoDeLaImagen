import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const PALETTE = {
    crimson: 0x971b45,
    beetroot: 0x6b2441,
    cream: 0xedeee1
};

const canvasHost = document.getElementById('pyramid-canvas');

if (canvasHost) {
    // 1. SET UP THE SCENE
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 2.2, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    canvasHost.appendChild(renderer.domElement);

    // Subtle lighting so the three faces read with depth
    const ambientLight = new THREE.AmbientLight(PALETTE.cream, 1.4);
    const keyLight = new THREE.DirectionalLight(PALETTE.cream, 1.8);
    keyLight.position.set(4, 6, 5);
    scene.add(ambientLight, keyLight);

    // 2. CREATE THE 3-SIDED PYRAMID
    const geometry = new THREE.ConeGeometry(1.75, 2.7, 3);
    const material = new THREE.MeshStandardMaterial({
        color: PALETTE.crimson,
        roughness: 0.55,
        metalness: 0.08
    });
    const pyramid = new THREE.Mesh(geometry, material);

    const edges = new THREE.EdgesGeometry(geometry);
    const line = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: PALETTE.beetroot })
    );
    pyramid.add(line);
    scene.add(pyramid);

    function resizeRenderer() {
        const { width, height } = canvasHost.getBoundingClientRect();
        if (!width || !height) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
        // Offset pyramid to the right on desktop so it balances .intro-copy
        pyramid.position.x = width > 768 ? 1.55 : 0;
    }

    resizeRenderer();
    window.addEventListener('resize', resizeRenderer);

    // 3. ORBIT CONTROLS (without hijacking page scroll)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.enablePan = false;

    // 4. RAYCASTER (click vs. drag separation + hover cursor)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const downPos = { x: 0, y: 0 };

    const FACE_TARGETS = {
        0: 'variacion-1',
        1: 'variacion-1',
        2: 'variacion-2',
        3: 'variacion-2',
        4: 'variacion-3',
        5: 'variacion-3'
    };

    function updatePointer(event) {
        const bounds = renderer.domElement.getBoundingClientRect();
        pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
        pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    }

    renderer.domElement.addEventListener('pointermove', (event) => {
        updatePointer(event);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObject(pyramid);
        const isInteractiveFace = hits.length > 0 && FACE_TARGETS[hits[0].faceIndex];
        renderer.domElement.style.cursor = isInteractiveFace ? 'pointer' : 'grab';
    });

    renderer.domElement.addEventListener('pointerdown', (event) => {
        downPos.x = event.clientX;
        downPos.y = event.clientY;
    });

    renderer.domElement.addEventListener('pointerup', (event) => {
        const moved = Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y);
        if (moved > 5) return; // Ignore orbit drags

        updatePointer(event);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObject(pyramid);
        if (!hits.length) return;

        const targetId = FACE_TARGETS[hits[0].faceIndex];
        const targetEl = targetId && document.getElementById(targetId);
        if (targetEl) {
            const anchor = targetEl.parentElement?.classList.contains('pin-spacer')
                ? targetEl.parentElement
                : targetEl;
            anchor.scrollIntoView({ behavior: 'smooth' });
        }
    });

    // 5. ANIMATION LOOP (pauses when hero is off-screen)
    let isVisible = true;
    const observer = new IntersectionObserver(
        ([entry]) => {
            isVisible = entry.isIntersecting;
        },
        { threshold: 0.05 }
    );
    observer.observe(canvasHost);

    function animate() {
        requestAnimationFrame(animate);
        if (!isVisible) return;
        pyramid.rotation.y += 0.005;
        controls.update();
        renderer.render(scene, camera);
    }

    animate();
}