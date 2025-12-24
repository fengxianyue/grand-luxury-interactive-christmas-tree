
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import Foliage from './Foliage';
import Ornaments from './Ornaments';
import Polaroids from './Polaroids';
import { HandData, TreeState, COLORS } from '../types';

const Scene: React.FC<{ handData: HandData; treeState: TreeState }> = ({ handData, treeState }) => {
  const transitionRef = useRef(0);
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((state, delta) => {
    // Smooth transition
    const target = treeState === TreeState.CHAOS ? 1 : 0;
    transitionRef.current = THREE.MathUtils.lerp(transitionRef.current, target, delta * 2.5);

    // Hand-driven camera tilt/perspective
    if (handData.detected) {
      const targetRotationY = (handData.x - 0.5) * 0.5;
      const targetRotationX = (handData.y - 0.5) * 0.3;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotationY, 0.1);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotationX, 0.1);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central Trunk */}
      <mesh position={[0, 3, 0]}>
        <cylinderGeometry args={[0.2, 0.8, 12, 12]} />
        <meshStandardMaterial color="#2d1a0a" metalness={0.2} roughness={0.8} />
      </mesh>

      {/* Main Elements */}
      <Foliage transition={transitionRef.current} />
      <Ornaments transition={transitionRef.current} />
      <Polaroids transition={transitionRef.current} />

      {/* Lighting */}
      <pointLight position={[0, 5, 0]} intensity={20} color={COLORS.luxuryGold} />
      <pointLight position={[5, 2, 5]} intensity={10} color={COLORS.emerald} />
      <pointLight position={[-5, 2, -5]} intensity={10} color={COLORS.deepRed} />
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.15} 
        penumbra={1} 
        intensity={50} 
        castShadow 
        color={COLORS.gold}
      />
      
      {/* Floating Sparkles in the air */}
      <Sparkles count={50} transition={transitionRef.current} />
    </group>
  );
};

const Sparkles: React.FC<{ count: number; transition: number }> = ({ count, transition }) => {
  const points = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 30;
      p[i * 3 + 1] = (Math.random() - 0.5) * 30;
      p[i * 3 + 2] = (Math.random() - 0.5) * 30;
    }
    return p;
  }, [count]);

  const ref = useRef<THREE.Points>(null!);
  useFrame((state) => {
    ref.current.rotation.y += 0.001;
    ref.current.position.y = Math.sin(state.clock.getElapsedTime() * 0.5) * 1;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={points} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.1} color={COLORS.luxuryGold} transparent opacity={0.6} blending={THREE.AdditiveBlending} />
    </points>
  );
};

import { useMemo } from 'react';

export default Scene;
