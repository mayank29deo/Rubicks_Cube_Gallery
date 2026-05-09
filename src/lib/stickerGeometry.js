import * as THREE from 'three';

// Flat rounded-rectangle ShapeGeometry centered at the origin, with UVs
// remapped to [0, 1] across the bounding box.
export function makeRoundedStickerGeometry(size = 0.78, radius = 0.10) {
  const w = size / 2;
  const r = Math.min(radius, w - 0.001);

  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -w);
  shape.lineTo(w - r, -w);
  shape.quadraticCurveTo(w, -w, w, -w + r);
  shape.lineTo(w, w - r);
  shape.quadraticCurveTo(w, w, w - r, w);
  shape.lineTo(-w + r, w);
  shape.quadraticCurveTo(-w, w, -w, w - r);
  shape.lineTo(-w, -w + r);
  shape.quadraticCurveTo(-w, -w, -w + r, -w);

  const geometry = new THREE.ShapeGeometry(shape, 12);

  const positions = geometry.attributes.position;
  const uvs = new Float32Array(positions.count * 2);
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    uvs[i * 2] = (x + w) / size;
    uvs[i * 2 + 1] = (y + w) / size;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  return geometry;
}

function loadHTMLImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Center-crops the source image to a square and returns it as a CanvasTexture.
// Cap the side at 1024 so a 12 MP photo doesn't ship 12 MB to the GPU.
export async function loadImageToTexture(src, { maxSide = 1024 } = {}) {
  const img = await loadHTMLImage(src);
  const square = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const target = Math.min(square, maxSide);

  const canvas = document.createElement('canvas');
  canvas.width = target;
  canvas.height = target;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const sx = ((img.naturalWidth || img.width) - square) / 2;
  const sy = ((img.naturalHeight || img.height) - square) / 2;
  ctx.drawImage(img, sx, sy, square, square, 0, 0, target, target);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

// Clone a base square texture and configure it to display only the (col, row)
// sub-tile of a 3x3 grid.
export function subTextureFor(baseTexture, col, row) {
  const t = baseTexture.clone();
  t.image = baseTexture.image;
  t.needsUpdate = true;
  t.offset.set(col / 3, row / 3);
  t.repeat.set(1 / 3, 1 / 3);
  return t;
}
