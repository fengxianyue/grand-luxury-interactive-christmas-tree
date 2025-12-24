
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG, COLORS } from '../types';

const Foliage: React.FC<{ transition: number }> = ({ transition }) => {
  const pointsRef = useRef<THREE.Points>(null!);

  const { positions, chaosPositions, colors } = useMemo(() => {
    const pos = new Float32Array(CONFIG.needleCount * 3);
    const chaos = new Float32Array(CONFIG.needleCount * 3);
    const cols = new Float32Array(CONFIG.needleCount * 3);

    const emerald = new THREE.Color(COLORS.emerald);
    const gold = new THREE.Color(COLORS.gold);

    for (let i = 0; i < CONFIG.needleCount; i++) {
      // Tree Target (Cone)
      const r = Math.pow(Math.random(), 0.5) * CONFIG.treeRadius;
      const h = Math.random() * CONFIG.treeHeight;
      const ratio = 1 - (h / CONFIG.treeHeight);
      const angle = Math.random() * Math.PI * 2;
      
      const tx = Math.cos(angle) * r * ratio;
      const ty = h - 2;
      const tz = Math.sin(angle) * r * ratio;

      pos[i * 3] = tx;
      pos[i * 3 + 1] = ty;
      pos[i * 3 + 2] = tz;

      // Chaos Target (Sphere)
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const rad = Math.random() * CONFIG.chaosRadius;
      
      chaos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      chaos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
      chaos[i * 3 + 2] = rad * Math.cos(phi);

      // Colors - mix emerald and gold
      const mix = Math.random();
      const c = mix > 0.85 ? gold : emerald;
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }

    return { positions: pos, chaosPositions: chaos, colors: cols };
  }, []);

  const tempPositions = useMemo(() => new Float32Array(CONFIG.needleCount * 3), []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    
    const time = state.clock.getElapsedTime();
    const posAttr = pointsRef.current.geometry.attributes.position;

    for (let i = 0; i < CONFIG.needleCount; i++) {
      const i3 = i * 3;
      
      // Dynamic noise
      const noise = Math.sin(time + i) * 0.1 * transition;

      // Lerp between Tree and Chaos
      tempPositions[i3] = THREE.MathUtils.lerp(positions[i3], chaosPositions[i3], transition) + noise;
      tempPositions[i3 + 1] = THREE.MathUtils.lerp(positions[i3 + 1], chaosPositions[i3 + 1], transition) + noise;
      tempPositions[i3 + 2] = THREE.MathUtils.lerp(positions[i3 + 2], chaosPositions[i3 + 2], transition) + noise;
    }

    posAttr.set(tempPositions);
    posAttr.needsUpdate = true;
    
    // Rotate tree slowly
    pointsRef.current.rotation.y += 0.002 * (1 - transition);
    pointsRef.current.rotation.y += 0.01 * transition;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute 
          attach="attributes-position" 
          count={positions.length / 3} 
          array={positions} 
          itemSize={3} 
        />
        <bufferAttribute 
          attach="attributes-color" 
          count={colors.length / 3} 
          array={colors} 
          itemSize={3} 
        />
      </bufferGeometry>
      <pointsMaterial 
        size={0.06} 
        vertexColors 
        transparent 
        opacity={0.8} 
        sizeAttenuation 
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default Foliage;
