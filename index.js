import * as THREE from "three";
import { OrbitControls } from "jsm/controls/OrbitControls.js";

// imports
import getStars from "./src/getStars.js";
import getAtmosphere from "./src/getAtmosphere.js";
// to set up a scene we need a renderer a camera and a scene

// renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
const w = window.innerWidth;
const h = window.innerHeight;
renderer.setSize(w, h);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.5; // try 1.5–2.2
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

window.addEventListener("resize", () => {
  // Resize camera aspect ratio and renderer size to the new window size
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// camera
const fov = 75;
const aspect = w / h;
const near = 0.1;
const far = 500;
const camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
camera.position.z = 2;

// scene
const scene = new THREE.Scene();

// adding in orbit controls to be able to rotate the camera around the scene
const controls = new OrbitControls(camera, renderer.domElement); // this will allow us to rotate the camera around the scene using the mouse
controls.enableDamping = true; // this will add some inertia to the controls so that they feel smoother
controls.dampingFactor = 0.05; // this will control how much inertia the controls have, the higher the value the more inertia

// first object
// needs geometry and material to be visible then we can create a mesh and add it to the scene
const loader = new THREE.TextureLoader();
const detail = 12;
const geo = new THREE.IcosahedronGeometry(1, detail);

const dayTexture = loader.load("./textures/8k_earth_daymap.jpg");
dayTexture.colorSpace = THREE.SRGBColorSpace;

// const normalTexture = loader.load("./textures/8k_earth_normal_map.jpg");
// const displacementTexture = loader.load("./textures/.jpg");

const mat = new THREE.MeshStandardMaterial({
  map: dayTexture,
  //   normalMap: normalTexture,
  normalScale: new THREE.Vector2(0.8, 0.8), // controls surface sharpness
  //   displacementMap: displacementTexture,
  displacementScale: 0.03, // VERY small for Earth realism
  roughness: 0.9,
  metalness: 0.0,
});
const earthGroup = new THREE.Group();
earthGroup.rotation.z = (-23.4 * Math.PI) / 100;
scene.add(earthGroup);

const earthMesh = new THREE.Mesh(geo, mat);
earthGroup.add(earthMesh);

const LightsMat = new THREE.MeshBasicMaterial({
  map: loader.load("./textures/8k_earth_nightmap.jpg"),
  blending: THREE.AdditiveBlending,
  //   transparent: true,
  opacity: 1.0,
  depthWrite: false,
});
LightsMat.color = new THREE.Color(0xffffff);
LightsMat.color.multiplyScalar(1.8);

const lightsMesh = new THREE.Mesh(geo, LightsMat);
earthGroup.add(lightsMesh);

const cloudMat = new THREE.MeshStandardMaterial({
  map: loader.load("./textures/8k_earth_clouds.jpg"),
  transparent: true,
  opacity: 0.8,
});
const cloudMesh = new THREE.Mesh(geo, cloudMat);
cloudMesh.scale.setScalar(1.02);
earthGroup.add(cloudMesh);
// adding in the stars
const stars = getStars({
  count: 10000,
  radius: 50,
  size: 0.05,
});

const atmosphere = getAtmosphere(1.05);
earthGroup.add(atmosphere);

scene.add(stars);

// sunlight
const sunLight = new THREE.DirectionalLight(0xffffff, 1);
sunLight.position.set(-2, +0.5, 1.5);
scene.add(sunLight);

// directional Light
const dirLight = new THREE.DirectionalLight(0xaa5500, 1);
dirLight.position.set(1, 10, 1);
// scene.add(dirLight);

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
  lightsMesh.rotation.y += 0.002;
  cloudMesh.rotation.y += 0.003;
  stars.position.copy(camera.position);
  stars.rotation.y += 0.0004;
  earthMesh.rotation.y += 0.002;
  controls.update();
  atmosphere.rotation.y += 0.002;
  atmosphere.material.uniforms.lightDirection.value.copy(
    sunLight.position.clone().normalize(),
  );
}

animate();
