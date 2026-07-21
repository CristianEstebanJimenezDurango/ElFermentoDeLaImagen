import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. SET UP THE SCENE
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 3, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Add controls to drag and rotate
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// 2. CREATE THE 3-SIDED PYRAMID
// ConeGeometry parameters: (radius, height, radialSegments)
const geometry = new THREE.ConeGeometry(2, 3, 3);
const material = new THREE.MeshBasicMaterial({ color: 0x00ff88 });
const pyramid = new THREE.Mesh(geometry, material);

// Add white borders to make the shape clear
const edges = new THREE.EdgesGeometry(geometry);
const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff }));
pyramid.add(line);

scene.add(pyramid);

// 3. SET UP THE RAYCASTER (For click detection)
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (event) => {
    // Convert mouse click into 3D space coordinates
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(pyramid);

    if (intersects.length > 0) {
        const faceIndex = intersects[0].faceIndex;

        // Determine which side was clicked and redirect
        if (faceIndex === 0 || faceIndex === 1) {
            window.location.href = 'page1.html'; 
        } else if (faceIndex === 2 || faceIndex === 3) {
            window.location.href = 'page2.html'; 
        } else if (faceIndex === 4 || faceIndex === 5) {
            window.location.href = 'page3.html'; 
        } else {
            console.log("Base clicked (no redirect)");
        }
    }
});

// Keep everything scaled correctly if the window is resized
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// 4. ANIMATION LOOP
function animate() {
    requestAnimationFrame(animate);
    pyramid.rotation.y += 0.005; // Auto-spin
    controls.update();
    renderer.render(scene, camera);
}

animate();