import { useMemo } from 'react';
import * as THREE from 'three';
import { makeRoundedStickerGeometry } from '../lib/stickerGeometry.js';
import { STICKER_SIZE, STICKER_RADIUS } from '../lib/cube.js';

// Cache the geometry — every sticker shares the same shape.
let _geom = null;
function getGeom() {
  if (!_geom) _geom = makeRoundedStickerGeometry(STICKER_SIZE, STICKER_RADIUS);
  return _geom;
}

export default function Sticker({ position, rotation, color, texture }) {
  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: texture ? '#ffffff' : color,
      map: texture || null,
      roughness: 0.32,
      metalness: 0.05,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
      reflectivity: 0.45,
    });
    return m;
  }, [color, texture]);

  return (
    <mesh
      geometry={getGeom()}
      material={material}
      position={position}
      rotation={rotation}
      castShadow
      receiveShadow
    />
  );
}
