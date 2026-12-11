import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const PYRAMID_DIM = {
    radius: 1.75,
    height: 2.7
};

const SCALE_CONFIG = {
    start: 1,     // Tamaño inicial arriba de la página (scroll = 0)
    end: 0.35,    // Tamaño al bajar (usa > 1, ej. 1.45, si prefieres que crezca)
    smooth: 0.12  // Suavidad de interpolación
};

const HOVER_CONFIG = {
    glowIntensity: 0.35, // Iluminación cálida sobre el video al pasar el cursor (0 a 1)
    fadeSpeed: 0.16      // Velocidad de transición del brillo
};

const BASE_CAMERA_POS = new THREE.Vector3(0, 2.2, 6.2);

const FACES = [
    {
        targetId: 'variacion-1',
        label: 'V-I',
        videoUrl: 'videos/Video1CortarRebanadas.mp4',
        fallbackBase: '#9e1f49',
        fallbackStain: '#6b2441',
        hoverGlow: 0xe0527d
    },
    {
        targetId: 'variacion-2',
        label: 'V-II',
        videoUrl: 'videos/Video2CortarCuadritos.mp4',
        fallbackBase: '#6b2441',
        fallbackStain: '#3f1225',
        hoverGlow: 0xc9426b
    },
    {
        targetId: 'variacion-3',
        label: 'V-III',
        videoUrl: 'videos/Video3CortarMacerando.mp4',
        fallbackBase: '#bf4364',
        fallbackStain: '#871d40',
        hoverGlow: 0xf06c91
    }
];

function createPyramidGeometry(radius, height) {
    const geometry = new THREE.BufferGeometry();
    const circumcenterOffset = (radius ** 2) / (2 * height);
    const topY = height / 2 + circumcenterOffset;
    const baseY = -height / 2 + circumcenterOffset;

    const apex = new THREE.Vector3(0, topY, 0);
    const base = [0, 1, 2].map((i) => {
        const angle = (i * 2 * Math.PI) / 3;
        return new THREE.Vector3(radius * Math.sin(angle), baseY, radius * Math.cos(angle));
    });

    // Esquina inferior izquierda y normal exterior de cada cara lateral
    const faceMeta = [0, 1, 2].map((i) => {
        const v0 = base[i];
        const v1 = base[(i + 1) % 3];
        const centroid = new THREE.Vector3().add(v0).add(v1).add(apex).divideScalar(3);
        const edge1 = new THREE.Vector3().subVectors(v1, v0);
        const edge2 = new THREE.Vector3().subVectors(apex, v0);
        const normal = new THREE.Vector3().crossVectors(edge1, edge2).normalize();

        // Ancla la etiqueta dentro de la esquina inferior izquierda de cada triángulo
        const labelAnchor = new THREE.Vector3().lerpVectors(v0, centroid, 0.36);
        labelAnchor.addScaledVector(normal, 0.06);

        return { labelAnchor, normal };
    });

    // 4 triángulos independientes: 3 caras laterales (Variación I, II, III) + 1 base inferior
    const positions = new Float32Array([
        ...base[0].toArray(), ...base[1].toArray(), ...apex.toArray(),
        ...base[1].toArray(), ...base[2].toArray(), ...apex.toArray(),
        ...base[2].toArray(), ...base[0].toArray(), ...apex.toArray(),
        ...base[0].toArray(), ...base[2].toArray(), ...base[1].toArray()
    ]);

    const uvs = new Float32Array([
        0.18, 0.0,  0.82, 0.0,  0.5, 1.0,
        0.18, 0.0,  0.82, 0.0,  0.5, 1.0,
        0.18, 0.0,  0.82, 0.0,  0.5, 1.0,
        0.0, 0.0,   1.0, 0.0,   0.5, 1.0
    ]);

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geometry.computeVertexNormals();

    geometry.clearGroups();
    geometry.addGroup(0, 3, 0); // Variación I
    geometry.addGroup(3, 3, 1); // Variación II
    geometry.addGroup(6, 3, 2); // Variación III
    geometry.addGroup(9, 3, 3); // Base inferior

    return { geometry, faceMeta };
}

function createFallbackPigmentTexture(baseHex, stainHex) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, baseHex);
    grad.addColorStop(0.55, stainHex);
    grad.addColorStop(1, baseHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function createFaceVideoTexture(face, onFallback) {
    const video = document.createElement('video');
    video.src = face.videoUrl;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';

    video.addEventListener('loadeddata', () => {
        video.play().catch(() => {});
    });

    video.addEventListener('error', () => {
        console.warn(`[pyramid] No se pudo cargar "${face.videoUrl}". Usando textura de respaldo.`);
        onFallback(createFallbackPigmentTexture(face.fallbackBase, face.fallbackStain));
    });

    const texture = new THREE.VideoTexture(video);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    return { video, texture };
}

function navigateToVariation(targetId) {
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    const anchor = targetEl.parentElement?.classList.contains('pin-spacer')
        ? targetEl.parentElement
        : targetEl;
    anchor.scrollIntoView({ behavior: 'smooth' });
}

const canvasHost = document.getElementById('pyramid-canvas');

if (canvasHost) {
    // 1. SCENE, CAMERA & RENDERERS (WebGL + CSS2D para etiquetas interactivas)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.copy(BASE_CAMERA_POS);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    canvasHost.appendChild(renderer.domElement);

    const labelRenderer = new CSS2DRenderer();
    labelRenderer.domElement.className = 'pyramid-labels-layer';
    canvasHost.appendChild(labelRenderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
    const keyLight = new THREE.DirectionalLight(0xfff5f7, 1.4);
    keyLight.position.set(4, 6, 5);
    const rimLight = new THREE.DirectionalLight(0xedeee1, 0.8);
    rimLight.position.set(-4, -2, -3);
    scene.add(ambientLight, keyLight, rimLight);

    // 2. PYRAMID WITH 3 INDEPENDENT PLANAR VIDEO FACES + BASE CAP
    const { geometry, faceMeta } = createPyramidGeometry(PYRAMID_DIM.radius, PYRAMID_DIM.height);

    const faceVideos = [];
    const faceMaterials = FACES.map((face) => {
        const material = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            roughness: 0.34,
            metalness: 0.02,
            clearcoat: 0.5,
            clearcoatRoughness: 0.2,
            emissive: new THREE.Color(face.hoverGlow),
            emissiveIntensity: 0
        });

        const { video, texture } = createFaceVideoTexture(face, (fallbackTex) => {
            material.map = fallbackTex;
            material.needsUpdate = true;
        });

        material.map = texture;
        faceVideos.push(video);
        return material;
    });

    const baseCapMaterial = new THREE.MeshStandardMaterial({
        color: 0x4a162b,
        roughness: 0.75,
        metalness: 0.05
    });

    const pyramid = new THREE.Mesh(geometry, [...faceMaterials, baseCapMaterial]);

    const edges = new THREE.EdgesGeometry(geometry);
    const line = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({
            color: 0x4a162b,
            transparent: true,
            opacity: 0.55
        })
    );
    pyramid.add(line);
    scene.add(pyramid);

    // 3. CLICKABLE VARIATION LABELS ANCHORED TO EACH TRIANGULAR FACE CORNER
    let hoveredFace = -1;
    let labelHoveredFace = -1;

    const faceLabels = FACES.map((face, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'pyramid-face-label';
        button.textContent = face.label;
        button.setAttribute('aria-label', `Ir a ${face.label}`);

        button.addEventListener('pointerenter', () => {
            labelHoveredFace = index;
        });

        button.addEventListener('pointerleave', () => {
            if (labelHoveredFace === index) labelHoveredFace = -1;
        });

        button.addEventListener('pointerdown', (event) => {
            event.stopPropagation();
        });

        button.addEventListener('click', (event) => {
            event.stopPropagation();
            navigateToVariation(face.targetId);
        });

        const labelObj = new CSS2DObject(button);
        labelObj.position.copy(faceMeta[index].labelAnchor);
        pyramid.add(labelObj);

        return {
            button,
            localNormal: faceMeta[index].normal,
            localAnchor: faceMeta[index].labelAnchor
        };
    });

    function syncVideoPlayback(shouldPlay) {
        faceVideos.forEach((video) => {
            if (shouldPlay) {
                if (video.paused) video.play().catch(() => {});
            } else if (!video.paused) {
                video.pause();
            }
        });
    }

    // 4. ORBIT CONTROLS
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.update();

    function resizeRenderer() {
        const { width, height } = canvasHost.getBoundingClientRect();
        if (!width || !height) return;

        const aspect = width / height;
        camera.aspect = aspect;

        if (window.innerWidth > 768) {
            camera.position.copy(BASE_CAMERA_POS);
            camera.setViewOffset(width, height, -width * 0.18, 0, width, height);
        } else {
            camera.clearViewOffset();
            // Ajusta la distancia de la cámara para que la pirámide completa quepa en cualquier pantalla móvil
            const fitFactor = Math.max(1, 0.94 / Math.min(1, aspect));
            camera.position.copy(BASE_CAMERA_POS).multiplyScalar(fitFactor);
        }

        camera.updateProjectionMatrix();
        controls.update();
        renderer.setSize(width, height);
        labelRenderer.setSize(width, height);
    }

    resizeRenderer();
    window.addEventListener('resize', resizeRenderer);
    if (typeof ResizeObserver !== 'undefined') {
        const hostResizeObserver = new ResizeObserver(resizeRenderer);
        hostResizeObserver.observe(canvasHost);
    }

    // 5. RAYCASTER: HOVER ILLUMINATION + CLICK NAVIGATION ON FACE SURFACE
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const downPos = { x: 0, y: 0 };

    function updatePointer(event) {
        const bounds = renderer.domElement.getBoundingClientRect();
        pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
        pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    }

    function getHoveredFaceIndex(event) {
        updatePointer(event);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObject(pyramid);
        if (!hits.length) return -1;

        const faceIdx = hits[0].faceIndex;
        return faceIdx >= 0 && faceIdx < FACES.length ? faceIdx : -1;
    }

    renderer.domElement.addEventListener('pointermove', (event) => {
        hoveredFace = getHoveredFaceIndex(event);
        renderer.domElement.style.cursor = hoveredFace !== -1 ? 'pointer' : 'grab';
    });

    renderer.domElement.addEventListener('pointerleave', () => {
        hoveredFace = -1;
        renderer.domElement.style.cursor = 'grab';
    });

    renderer.domElement.addEventListener('pointerdown', (event) => {
        downPos.x = event.clientX;
        downPos.y = event.clientY;
    });

    renderer.domElement.addEventListener('pointerup', (event) => {
        const moved = Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y);
        if (moved > 5) return;

        const clickedFace = getHoveredFaceIndex(event);
        if (clickedFace !== -1) {
            navigateToVariation(FACES[clickedFace].targetId);
        }
    });

    // 6. SCROLL-DRIVEN SCALE + ANIMATION LOOP
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let targetScale = SCALE_CONFIG.start;

    function updateTargetScale() {
        if (reducedMotion) {
            targetScale = SCALE_CONFIG.start;
            return;
        }
        const maxScroll = Math.max(window.innerHeight, 1);
        const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
        targetScale = THREE.MathUtils.lerp(SCALE_CONFIG.start, SCALE_CONFIG.end, progress);
    }

    updateTargetScale();
    window.addEventListener('scroll', updateTargetScale, { passive: true });
    window.addEventListener('resize', updateTargetScale);

    let isVisible = true;
    const observer = new IntersectionObserver(
        ([entry]) => {
            isVisible = entry.isIntersecting;
            syncVideoPlayback(isVisible);
        },
        { threshold: 0.05 }
    );
    observer.observe(canvasHost);
    syncVideoPlayback(isVisible);

    const worldNormal = new THREE.Vector3();
    const worldPoint = new THREE.Vector3();
    const toCamera = new THREE.Vector3();

    function animate() {
        requestAnimationFrame(animate);
        if (!isVisible) return;

        const activeFace = labelHoveredFace !== -1 ? labelHoveredFace : hoveredFace;

        faceMaterials.forEach((mat, idx) => {
            const targetGlow = idx === activeFace ? HOVER_CONFIG.glowIntensity : 0;
            mat.emissiveIntensity = THREE.MathUtils.lerp(
                mat.emissiveIntensity,
                targetGlow,
                HOVER_CONFIG.fadeSpeed
            );
        });

        const nextScale = THREE.MathUtils.lerp(pyramid.scale.x, targetScale, SCALE_CONFIG.smooth);
        pyramid.scale.setScalar(nextScale);

        pyramid.rotation.y += 0.005;
        controls.update();
        pyramid.updateMatrixWorld();

        // Muestra solo las etiquetas de las caras orientadas hacia la cámara
        faceLabels.forEach(({ button, localNormal, localAnchor }, idx) => {
            worldNormal.copy(localNormal).applyQuaternion(pyramid.quaternion);
            worldPoint.copy(localAnchor).applyMatrix4(pyramid.matrixWorld);
            toCamera.subVectors(camera.position, worldPoint).normalize();

            const facing = worldNormal.dot(toCamera);
            const isFrontFacing = facing > 0.14 && nextScale > 0.45;

            button.style.opacity = isFrontFacing ? '1' : '0';
            button.style.pointerEvents = isFrontFacing ? 'auto' : 'none';
            button.classList.toggle('is-active', idx === activeFace);
        });

        renderer.render(scene, camera);
        labelRenderer.render(scene, camera);
    }

    animate();
}
