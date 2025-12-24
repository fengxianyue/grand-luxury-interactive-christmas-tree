
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Image } from '@react-three/drei';
import { CONFIG } from '../types';

// Replace these paths with your own local image paths
// Put images in the "public/photos" folder
const MY_PHOTOS = [
  '/photos/1.jpg',
  '/photos/2.jpg',
  '/photos/3.jpg',
];

const Polaroid: React.FC<{ index: number, transition: number }> = ({ index, transition }) => {
  const meshRef = useRef<THREE.Group>(null!);
  
  const { targetPos, chaosPos, rotation, imageUrl } = useMemo(() => {
    const angle = (index / CONFIG.photoCount) * Math.PI * 2;
    const h = (index / CONFIG.photoCount) * CONFIG.treeHeight * 0.8;
    const r = (1 - h / CONFIG.treeHeight) * CONFIG.treeRadius * 0.7;
    
    return {
      targetPos: new THREE.Vector3(Math.cos(angle) * r, h - 1, Math.sin(angle) * r),
      chaosPos: new THREE.Vector3(
        (Math.random() - 0.5) * CONFIG.chaosRadius * 2,
        (Math.random() - 0.5) * CONFIG.chaosRadius * 2,
        (Math.random() - 0.5) * CONFIG.chaosRadius * 2
      ),
      rotation: new THREE.Euler(0, -angle + Math.PI / 2, 0),
      imageUrl: MY_PHOTOS[index % MY_PHOTOS.length]
    };
  }, [index]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const p = new THREE.Vector3().lerpVectors(targetPos, chaosPos, transition);
    
    if (transition > 0.1) {
      p.y += Math.sin(time + index) * 0.3 * transition;
      meshRef.current.rotation.z = Math.sin(time * 0.5 + index) * 0.2 * transition;
    }
    
    meshRef.current.position.copy(p);
    
    // In chaos, let them spin
    if (transition > 0.5) {
      meshRef.current.rotation.y += 0.01;
    } else {
      meshRef.current.rotation.copy(rotation);
    }
  });

  return (
    <group ref={meshRef}>
      {/* Polaroid Frame */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[1.2, 1.4]} />
        <meshStandardMaterial color="white" />
      </mesh>
      {/* Photo */}
      <Image url={imageUrl} transparent opacity={1} scale={[1, 1]} position={[0, 0.1, 0]} />
      {/* Bottom text area */}
      <mesh position={[0, -0.55, 0]}>
        <planeGeometry args={[1, 0.2]} />
        <meshBasicMaterial color="#eee" transparent opacity={0.5} />
      </mesh>
    </group>
  );
};

const Polaroids: React.FC<{ transition: number }> = ({ transition }) => {
  return (
    <group>
      {Array.from({ length: CONFIG.photoCount }).map((_, i) => (
        <Polaroid key={i} index={i} transition={transition} />
      ))}
    </group>
  );
};

export default Polaroids;
