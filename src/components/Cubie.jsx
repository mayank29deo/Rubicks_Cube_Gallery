import { RoundedBox } from '@react-three/drei';
import Sticker from './Sticker.jsx';
import {
  CUBIE_SIZE,
  STICKER_OFFSET,
  visibleFacesForCubie,
} from '../lib/cube.js';

const FACE_LOCAL_POS = {
  right:  [STICKER_OFFSET, 0, 0],
  left:   [-STICKER_OFFSET, 0, 0],
  top:    [0, STICKER_OFFSET, 0],
  bottom: [0, -STICKER_OFFSET, 0],
  front:  [0, 0, STICKER_OFFSET],
  back:   [0, 0, -STICKER_OFFSET],
};

export default function Cubie({ position, gridPos, faceTextures }) {
  const [gx, gy, gz] = gridPos;
  const visible = visibleFacesForCubie(gx, gy, gz);

  return (
    <group position={position}>
      <RoundedBox
        args={[CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE]}
        radius={0.07}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#0d0a18" roughness={0.55} metalness={0.05} />
      </RoundedBox>

      {visible.map(({ face, col, row }) => {
        const tex = faceTextures?.[face.id]?.[row * 3 + col] || null;
        return (
          <Sticker
            key={face.id}
            position={FACE_LOCAL_POS[face.id]}
            rotation={face.rotation}
            color={face.color}
            texture={tex}
          />
        );
      })}
    </group>
  );
}
