
import React, { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, PerspectiveCamera, Loader } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import Scene from './components/Scene';
import HandTracker from './components/HandTracker';
import { HandData, TreeState } from './types';

const App: React.FC = () => {
  const [handData, setHandData] = useState<HandData>({
    isOpen: false,
    x: 0.5,
    y: 0.5,
    detected: false
  });

  const transitionRef = useRef(0);
  const [treeState, setTreeState] = useState<TreeState>(TreeState.FORMED);

  useEffect(() => {
    setTreeState(handData.isOpen ? TreeState.CHAOS : TreeState.FORMED);
  }, [handData.isOpen]);

  return (
    <div className="relative w-full h-screen bg-[#01160e]">
      {/* 3D Scene */}
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 4, 20]} fov={45} />
        
        <color attach="background" args={['#010a06']} />
        
        <Scene handData={handData} treeState={treeState} />

        <Environment preset="lobby" />
        
        <EffectComposer disableNormalPass>
          <Bloom 
            luminanceThreshold={0.8} 
            mipmapBlur 
            intensity={1.5} 
            radius={0.4} 
          />
          <Noise opacity={0.05} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>

        <OrbitControls 
          enablePan={false} 
          minDistance={10} 
          maxDistance={40}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-8 pointer-events-none flex flex-col items-center">
        <h1 className="text-5xl md:text-7xl font-bold text-[#D4AF37] tracking-tighter drop-shadow-2xl text-center uppercase" style={{ fontFamily: "'Cinzel', serif" }}>
          Grand Luxury
        </h1>
        <p className="text-xl md:text-2xl text-[#043927] bg-[#D4AF37] px-6 py-1 mt-2 font-bold uppercase tracking-widest shadow-xl">
          Christmas Tree
        </p>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-full max-w-lg text-center pointer-events-none">
        <div className="p-4 bg-black/40 backdrop-blur-md rounded-full border border-[#D4AF37]/30">
          <p className="text-[#D4AF37] text-sm uppercase tracking-[0.3em] font-bold">
            {handData.detected 
              ? (handData.isOpen ? "Hand Open: CHAOS UNLEASHED" : "Fist Closed: FORMING TRADITION") 
              : "Detecting Hand... Use Camera to Control"}
          </p>
        </div>
      </div>

      {/* Camera Feed for Tracking */}
      <div className="absolute top-4 right-4 w-48 h-36 rounded-xl border-2 border-[#D4AF37] overflow-hidden shadow-2xl bg-black">
        <HandTracker onHandData={setHandData} />
      </div>

      <Loader />
    </div>
  );
};

export default App;
