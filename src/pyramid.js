import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. SET UP THE SCENE
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 3, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); 
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// 2. CREATE THE TEXTURE (The "Wallpaper")
const canvas = document.createElement('canvas');
canvas.width = 1536; 
canvas.height = 512;
const ctx = canvas.getContext('2d');

ctx.fillStyle = '#222222'; 
ctx.fillRect(0, 0, canvas.width, canvas.height);

// We rely on the CSS fallback if the custom font takes a moment to load
ctx.font = '80px "BlockyRiot", sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';

ctx.fillStyle = '#00ff88'; 
ctx.fillText('I', 256, 400); 

ctx.fillStyle = '#ff4444'; 
ctx.fillText('II', 768, 400);

ctx.fillStyle = '#4488ff'; 
ctx.fillText('III', 1280, 400);

const textTexture = new THREE.CanvasTexture(canvas);
textTexture.colorSpace = THREE.SRGBColorSpace;
textTexture.offset.x = 0; 

// 3. CREATE THE 3-SIDED PYRAMID
const geometry = new THREE.ConeGeometry(2, 3, 3);

// Array of materials: Index 0 is the sides, Index 1 is the blank base
const sideMaterial = new THREE.MeshBasicMaterial({ map: textTexture });
const baseMaterial = new THREE.MeshBasicMaterial({ color: 0x222222 }); 

const pyramid = new THREE.Mesh(geometry, [sideMaterial, baseMaterial]);

// Add the white borders
const edges = new THREE.EdgesGeometry(geometry);
const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff }));
pyramid.add(line);

scene.add(pyramid);

// 4. SET UP THE RAYCASTER (The "Buttons")
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    
    // The 'false' parameter tells the raycaster to ignore the white border lines
    const intersects = raycaster.intersectObject(pyramid, false);

    if (intersects.length > 0) {
        const intersect = intersects[0];

        // --- DEBUG TOOLS ---
        // Press F12 and view the Console to see these values when you click!
        console.log("Material Index Clicked:", intersect.face.materialIndex);
        if (intersect.uv) console.log("UV X Coordinate:", intersect.uv.x);

        // 1. Ignore the base
        if (intersect.face.materialIndex === 1) {
            console.log("Base clicked. Doing nothing.");
            return; 
        }

        // 2. Route the click based on the exact 2D coordinates of the wallpaper (UV)
        const uvX = intersect.uv.x;

        if (uvX <= 0.334) {
            window.location.href = 'variacion-1.html'; 
        } else if (uvX <= 0.667) {
            window.location.href = 'variacion-2.html'; 
        } else {
            window.location.href = 'variacion-3.html'; 
        }
    }
});

// 5. HANDLE WINDOW RESIZING
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// 6. ANIMATION LOOP
function animate() {
    requestAnimationFrame(animate);
    pyramid.rotation.y += 0.005; // Auto-spin
    controls.update();
    renderer.render(scene, camera);
}

animate();