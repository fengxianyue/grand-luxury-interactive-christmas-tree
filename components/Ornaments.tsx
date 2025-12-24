
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG, COLORS } from '../types';

const Ornaments: React.FC<{ transition: number }> = ({ transition }) => {
  const ballRef = useRef<THREE.InstancedMesh>(null!);
  const giftRef = useRef<THREE.InstancedMesh>(null!);
  const lightRef = useRef<THREE.InstancedMesh>(null!);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Compute positions once
  const ballData = useMemo(() => {
    return Array.from({ length: CONFIG.ornamentCount }, () => {
      const h = Math.random() * CONFIG.treeHeight * 0.8;
      const ratio = 1 - (h / CONFIG.treeHeight);
      const angle = Math.random() * Math.PI * 2;
      const r = ratio * CONFIG.treeRadius * 0.9;
      
      const targetPos = new THREE.Vector3(Math.cos(angle) * r, h - 2, Math.sin(angle) * r);
      const chaosPos = new THREE.Vector3(
        (Math.random() - 0.5) * CONFIG.chaosRadius * 2,
        (Math.random() - 0.5) * CONFIG.chaosRadius * 2,
        (Math.random() - 0.5) * CONFIG.chaosRadius * 2
      );
      
      const color = new THREE.Color(Math.random() > 0.5 ? COLORS.gold : COLORS.deepRed);
      const scale = 0.2 + Math.random() * 0.2;
      
      return { targetPos, chaosPos, color, scale };
    });
  }, []);

  const giftData = useMemo(() => {
    return Array.from({ length: CONFIG.giftCount }, () => {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * 4 + 2;
      const targetPos = new THREE.Vector3(Math.cos(angle) * r, -2.5, Math.sin(angle) * r);
      const chaosPos = new THREE.Vector3(
        (Math.random() - 0.5) * CONFIG.chaosRadius * 1.5,
        (Math.random() - 0.5) * CONFIG.chaosRadius * 1.5,
        (Math.random() - 0.5) * CONFIG.chaosRadius * 1.5
      );
      const color = new THREE.Color(Math.random() > 0.5 ? COLORS.emerald : COLORS.deepRed);
      const scale = 0.6 + Math.random() * 0.4;
      return { targetPos, chaosPos, color, scale };
    });
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    // Balls (Light weight - move more)
    ballData.forEach((data, i) => {
      const p = new THREE.Vector3().lerpVectors(data.targetPos, data.chaosPos, transition);
      // Floating effect in chaos
      if (transition > 0.1) {
        p.y += Math.sin(time + i) * 0.5 * transition;
        p.x += Math.cos(time * 0.5 + i) * 0.2 * transition;
      }
      dummy.position.copy(p);
      dummy.scale.setScalar(data.scale);
      dummy.rotation.set(time * 0.2, time * 0.1, 0);
      dummy.updateMatrix();
      ballRef.current.setMatrixAt(i, dummy.matrix);
      ballRef.current.setColorAt(i, data.color);
    });
    ballRef.current.instanceMatrix.needsUpdate = true;
    if (ballRef.current.instanceColor) ballRef.current.instanceColor.needsUpdate = true;

    // Gifts (Heavy weight - move less/slower)
    giftData.forEach((data, i) => {
      const p = new THREE.Vector3().lerpVectors(data.targetPos, data.chaosPos, Math.pow(transition, 1.5));
      dummy.position.copy(p);
      dummy.scale.setScalar(data.scale);
      dummy.rotation.set(0, time * 0.1 + i, 0);
      dummy.updateMatrix();
      giftRef.current.setMatrixAt(i, dummy.matrix);
      giftRef.current.setColorAt(i, data.color);
    });
    giftRef.current.instanceMatrix.needsUpdate = true;
    if (giftRef.current.instanceColor) giftRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={ballRef} args={[undefined, undefined, CONFIG.ornamentCount]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial metalness={0.9} roughness={0.1} />
      </instancedMesh>
      
      <instancedMesh ref={giftRef} args={[undefined, undefined, CONFIG.giftCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial metalness={0.4} roughness={0.5} />
      </instancedMesh>
    </group>
  );
};

export default Ornaments;
