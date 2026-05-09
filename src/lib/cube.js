// Geometry constants for the 3x3x3 cube.
export const CUBIE_SIZE = 0.95;
export const CUBIE_GAP = 0.05;
export const SPACING = CUBIE_SIZE + CUBIE_GAP; // 1.0
export const STICKER_SIZE = 0.78;          // half-extent => actually edge length
export const STICKER_RADIUS = 0.10;
export const STICKER_OFFSET = CUBIE_SIZE / 2 + 0.005; // raise sticker just above the cubie face

// Six faces of the cube. uAxis/vAxis describe which world axes line up with the
// sticker's local U (right) and V (up) when the viewer looks at the face from
// outside the cube. uSign/vSign account for orientation flips.
//
// rotation is the Euler rotation applied to a default plane (normal +Z) so its
// normal points outward along this face.
export const FACE_DEFS = [
  {
    id: 'right',
    label: 'Right',
    color: '#FF8A3D',
    normal: [1, 0, 0],
    rotation: [0, Math.PI / 2, 0],
    uAxis: 'z', uSign: -1,
    vAxis: 'y', vSign: 1,
  },
  {
    id: 'left',
    label: 'Left',
    color: '#FF5C7A',
    normal: [-1, 0, 0],
    rotation: [0, -Math.PI / 2, 0],
    uAxis: 'z', uSign: 1,
    vAxis: 'y', vSign: 1,
  },
  {
    id: 'top',
    label: 'Top',
    color: '#FFE15A',
    normal: [0, 1, 0],
    rotation: [-Math.PI / 2, 0, 0],
    uAxis: 'x', uSign: 1,
    vAxis: 'z', vSign: -1,
  },
  {
    id: 'bottom',
    label: 'Bottom',
    color: '#A4E84B',
    normal: [0, -1, 0],
    rotation: [Math.PI / 2, 0, 0],
    uAxis: 'x', uSign: 1,
    vAxis: 'z', vSign: 1,
  },
  {
    id: 'front',
    label: 'Front',
    color: '#4FC3F7',
    normal: [0, 0, 1],
    rotation: [0, 0, 0],
    uAxis: 'x', uSign: 1,
    vAxis: 'y', vSign: 1,
  },
  {
    id: 'back',
    label: 'Back',
    color: '#B5A0FF',
    normal: [0, 0, -1],
    rotation: [0, Math.PI, 0],
    uAxis: 'x', uSign: -1,
    vAxis: 'y', vSign: 1,
  },
];

export const FACE_BY_ID = Object.fromEntries(FACE_DEFS.map((f) => [f.id, f]));

// All 27 cubie positions in {-1, 0, 1}^3.
export const CUBIE_POSITIONS = (() => {
  const out = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        out.push([x, y, z]);
      }
    }
  }
  return out;
})();

// For a cubie at (x, y, z), return the list of visible faces (face id + its
// sticker's (col, row) inside that face's 3x3 grid).
export function visibleFacesForCubie(x, y, z) {
  const pos = { x, y, z };
  const out = [];
  for (const face of FACE_DEFS) {
    const [nx, ny, nz] = face.normal;
    if (nx !== 0 && pos.x !== nx) continue;
    if (ny !== 0 && pos.y !== ny) continue;
    if (nz !== 0 && pos.z !== nz) continue;
    const col = face.uSign * pos[face.uAxis] + 1; // 0..2
    const row = face.vSign * pos[face.vAxis] + 1; // 0..2
    out.push({ face, col, row });
  }
  return out;
}
