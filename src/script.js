import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as dat from 'lil-gui';

// Debug GUI
const gui = new dat.GUI();

// Canvas
const canvas = document.querySelector('canvas.webgl');

// Scene
const scene = new THREE.Scene();

// Sizes
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
};

// Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100);
camera.position.z = 3;
scene.add(camera);

// Controls
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas: canvas });
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Objects - three spheres
const object1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#ff0000' })
);
object1.position.x = -2;

const object2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#ff0000' })
);

const object3 = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#ff0000' })
);
object3.position.x = 2;

scene.add(object1, object2, object3);

// Lights
const ambientLight = new THREE.AmbientLight('#ffffff', 0.3);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight('#ffffff', 0.7);
directionalLight.position.set(1, 2, 3);
scene.add(directionalLight);

// Raycaster and mouse
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// Handle resize
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;

    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();

    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Mouse move
window.addEventListener('mousemove', (event) => {
    mouse.x = event.clientX / sizes.width * 2 - 1;
    mouse.y = -(event.clientY / sizes.height) * 2 + 1;
});

// GLTF loader for duck
const gltfLoader = new GLTFLoader();
let model = null;

gltfLoader.load(
    './models/Duck/glTF-Binary/Duck.glb',
    (gltf) => {
        model = gltf.scene;
        model.position.y = -1.2;
        scene.add(model);
    }
);

// Track current intersection
let currentIntersect = null;

// Clock for animation
const clock = new THREE.Clock();

// Main animation loop
const tick = () => {
    const elapsedTime = clock.getElapsedTime();

    // Animate bouncing balls
    object1.position.y = Math.sin(elapsedTime * 0.3) * 1.5;
    object2.position.y = Math.sin(elapsedTime * 0.5) * 1.5;
    object3.position.y = Math.sin(elapsedTime * 0.8) * 1.5;

    // Update controls
    controls.update();

    // Raycast from camera to mouse
    raycaster.setFromCamera(mouse, camera);
    const objectsToTest = [object1, object2, object3];
    const intersects = raycaster.intersectObjects(objectsToTest);

    // Reset colors
    for (const object of objectsToTest) {
        object.material.color.set('#ff0000');
    }
    // Highlight intersected
    for (const intersect of intersects) {
        intersect.object.material.color.set('#0000ff');
    }

    // Mouse enter/leave for objects
    if (intersects.length) {
        if (!currentIntersect) {
            console.log('mouse enter');
        }
        currentIntersect = intersects[0];
    } else {
        if (currentIntersect) {
            console.log('mouse leave');
        }
        currentIntersect = null;
    }

    // Hover effect for the duck
    if (model) {
        const duckIntersects = raycaster.intersectObject(model, true);
        if (duckIntersects.length) {
            // Scale up smoothly
            model.scale.lerp(new THREE.Vector3(1.5, 1.5, 1.5), 0.1);
        } else {
            // Scale back to normal
            model.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
        }
    }

    // Render scene
    renderer.render(scene, camera);

    // Loop
    window.requestAnimationFrame(tick);
};

// Click detection
window.addEventListener('click', () => {
    if (currentIntersect) {
        switch (currentIntersect.object) {
            case object1:
                console.log('click on object 1');
                break;
            case object2:
                console.log('click on object 2');
                break;
            case object3:
                console.log('click on object 3');
                break;
        }
    }
});

// Start animation
tick();
