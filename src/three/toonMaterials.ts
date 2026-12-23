import * as THREE from 'three';

let sharedToonGradient: THREE.DataTexture | null = null;
let sharedGlowTexture: THREE.CanvasTexture | null = null;

/**
 * 3-step Makoto Shinkai cel-shading ramp for crisp anime shadow bands.
 */
export function getToonGradientMap(): THREE.DataTexture {
  if (sharedToonGradient) return sharedToonGradient;
  const data = new Uint8Array([
    72, 72, 86, 255, // Deep cool shadow
    168, 166, 178, 255, // Mid-tone
    255, 252, 246, 255, // Warm lit highlight
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  sharedToonGradient = tex;
  return tex;
}

/**
 * Soft radial additive glow texture for hip-lamp bloom and wet puddle highlights.
 */
export function getSoftGlowTexture(): THREE.CanvasTexture {
  if (sharedGlowTexture) return sharedGlowTexture;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 244, 212, 1)');
  grad.addColorStop(0.28, 'rgba(255, 186, 98, 0.68)');
  grad.addColorStop(0.62, 'rgba(235, 126, 54, 0.18)');
  grad.addColorStop(1, 'rgba(235, 126, 54, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  sharedGlowTexture = tex;
  return tex;
}

export function createToonMaterial(
  color: number,
  emissive = 0x000000,
  emissiveIntensity = 0
): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color,
    emissive,
    emissiveIntensity,
    gradientMap: getToonGradientMap(),
  });
}

const sharedOutlineMat = new THREE.MeshBasicMaterial({
  color: 0x121016,
  side: THREE.BackSide,
});

/**
 * Adds a crisp anime BackSide ink outline to a stylized mesh.
 */
export function addInkOutline(mesh: THREE.Mesh, scale = 1.055): THREE.Mesh {
  const outline = new THREE.Mesh(mesh.geometry, sharedOutlineMat);
  outline.scale.setScalar(scale);
  outline.renderOrder = -1;
  mesh.add(outline);
  return outline;
}

/**
 * Recursively disposes geometries, materials, and textures on teardown.
 */
export function disposeSceneResources(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (mat === sharedOutlineMat) continue;
        for (const val of Object.values(mat)) {
          if (val && typeof (val as THREE.Texture).dispose === 'function' && val !== sharedToonGradient && val !== sharedGlowTexture) {
            (val as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}
