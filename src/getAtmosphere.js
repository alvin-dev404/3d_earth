// getAtmosphere.js
import * as THREE from "three";

export default function getAtmosphere(radius = 1.06) {
  const geometry = new THREE.SphereGeometry(radius, 64, 64);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(0x4da6ff) },
      lightDirection: { value: new THREE.Vector3(1, 0, 0) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vWorldPosition;

      void main() {
        vNormal = normalize(normalMatrix * normal);
        vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      uniform vec3 lightDirection;
      varying vec3 vNormal;
      varying vec3 vWorldPosition;

      void main() {
        float fresnel = pow(1.0 - dot(vNormal, vec3(0,0,1.0)), 3.0);

        float sunFactor = max(dot(vNormal, normalize(lightDirection)), 0.0);

        float intensity = fresnel * sunFactor * 0.8;

        gl_FragColor = vec4(glowColor, intensity);
      }
    `,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
  });

  return new THREE.Mesh(geometry, material);
}
