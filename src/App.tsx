import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Gift, Heart, ArrowLeft, Music, Volume2, VolumeX } from 'lucide-react';
import * as THREE from 'three';

// --- Components ---

const Firecrackers = ({ active }: { active: boolean }) => {
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (active) {
      const fire = () => {
        const end = Date.now() + 1000;
        const frame = () => {
          confetti({
            particleCount: 2,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#ff0000', '#ffd700', '#ff69b4']
          });
          confetti({
            particleCount: 2,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#00ff00', '#0000ff', '#ff69b4']
          });

          if (Date.now() < end) {
            requestAnimationFrame(frame);
          }
        };
        frame();
      };
      fire();
      interval = setInterval(fire, 3000);
    }
    return () => clearInterval(interval);
  }, [active]);
  return null;
};

const CountdownPage = ({ onComplete }: { onComplete: () => void }) => {
  const [timeLeft, setTimeLeft] = useState(10); 
  const [isFirecrackerActive, setIsFirecrackerActive] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setUnlocked(true);
    }
  }, [timeLeft]);

  useEffect(() => {
    const cycle = () => {
      setIsFirecrackerActive(true);
      const onTimeout = setTimeout(() => {
        setIsFirecrackerActive(false);
      }, 10000);
      const nextCycle = setTimeout(cycle, 15000); // 10s on + 5s off = 15s total cycle
      return () => {
        clearTimeout(onTimeout);
        clearTimeout(nextCycle);
      };
    };
    const cleanup = cycle();
    return () => { if (cleanup) cleanup(); };
  }, []);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white relative overflow-hidden">
      <Firecrackers active={isFirecrackerActive} />
      
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center z-10"
      >
        <h1 className="text-4xl md:text-6xl font-serif italic mb-8 text-pink-400">The Countdown Begins...</h1>
        <div className="text-8xl md:text-9xl font-mono font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-pink-400 to-pink-600">
          {timeLeft > 0 ? timeLeft : "00"}
        </div>
        {timeLeft > 0 && <p className="mt-4 text-gray-400">Wait for the magic to happen</p>}
      </motion.div>

      {unlocked && (
        <motion.div 
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute bottom-20 flex flex-col items-center cursor-pointer group"
          onClick={onComplete}
        >
          <p className="mb-4 text-pink-300 font-medium animate-bounce">Clicked me</p>
          <div className="relative">
             <div className="absolute -inset-8 bg-pink-500/30 blur-2xl rounded-full group-hover:bg-pink-500/50 transition-all animate-pulse"></div>
             <div className="bg-pink-600 p-6 rounded-2xl shadow-2xl transform group-hover:rotate-12 transition-transform">
                <Gift size={60} className="text-white" />
             </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

const CakePage = ({ onNext, onBack }: { onNext: () => void, onBack: () => void }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [candlesOut, setCandlesOut] = useState([false, false, false]);
  const [taps, setTaps] = useState(0);
  const [message, setMessage] = useState("Blow out the candles first! (Tap them)");
  const [showBlackHole, setShowBlackHole] = useState(false);
  
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cakeGroupRef = useRef<THREE.Group | null>(null);
  const candlesRef = useRef<THREE.Mesh[]>([]);
  const flamesRef = useRef<THREE.Mesh[]>([]);
  const cakeMeshRef = useRef<THREE.Mesh | null>(null);
  const frostingMeshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    containerRef.current.appendChild(renderer.domElement);

    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);
    cakeGroupRef.current = cakeGroup;

    const textureLoader = new THREE.TextureLoader();
    const cakeTexture = textureLoader.load('https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=512&q=80');
    const frostingTexture = textureLoader.load('https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=512&q=80');

    // Cake base
    const cakeGeometry = new THREE.CylinderGeometry(2, 2, 1.5, 32);
    const cakeMaterial = new THREE.MeshStandardMaterial({ map: cakeTexture, color: 0xffffff });
    const cake = new THREE.Mesh(cakeGeometry, cakeMaterial);
    cakeGroup.add(cake);
    cakeMeshRef.current = cake;

    // Frosting
    const frostingGeometry = new THREE.CylinderGeometry(2.1, 2.1, 0.5, 32);
    const frostingMaterial = new THREE.MeshStandardMaterial({ map: frostingTexture, color: 0xffffff });
    const frosting = new THREE.Mesh(frostingGeometry, frostingMaterial);
    frosting.position.y = 0.5;
    cakeGroup.add(frosting);
    frostingMeshRef.current = frosting;

    // Candles
    const candleGeom = new THREE.CylinderGeometry(0.1, 0.1, 0.8, 16);
    const candleMat = new THREE.MeshStandardMaterial({ color: 0xffff00 });
    
    for (let i = 0; i < 3; i++) {
      const candle = new THREE.Mesh(candleGeom, candleMat);
      const angle = (i / 3) * Math.PI * 2;
      candle.position.set(Math.cos(angle) * 1.2, 1.2, Math.sin(angle) * 1.2);
      candle.userData = { index: i, type: 'candle' };
      scene.add(candle);
      candlesRef.current.push(candle);

      const flameGeom = new THREE.SphereGeometry(0.15, 8, 8);
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa500 });
      const flame = new THREE.Mesh(flameGeom, flameMat);
      flame.position.y = 0.5;
      candle.add(flame);
      flamesRef.current.push(flame);
    }

    const light = new THREE.PointLight(0xffffff, 1.5, 100);
    light.position.set(5, 5, 5);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0x404040, 1.2));

    camera.position.z = 7;
    camera.position.y = 3;
    camera.lookAt(0, 0, 0);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onMouseClick = (event: MouseEvent) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      if (intersects.length > 0) {
        let object = intersects[0].object;
        while (object.parent && !object.userData.type && object.parent !== scene) {
          object = object.parent as THREE.Mesh;
        }

        if (object.userData.type === 'candle') {
          handleCandleClick(object.userData.index);
        } else {
          handleCakeClick();
        }
      }
    };

    window.addEventListener('click', onMouseClick);

    const animate = () => {
      requestAnimationFrame(animate);
      if (cakeGroup) cakeGroup.rotation.y += 0.005;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', onMouseClick);
      containerRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  // Update cake geometry for cutting animation
  useEffect(() => {
    if (!cakeMeshRef.current || !frostingMeshRef.current || taps === 0) return;

    const thetaLength = Math.PI * 2 * (1 - taps / 4);
    
    // Dispose old geometries
    cakeMeshRef.current.geometry.dispose();
    frostingMeshRef.current.geometry.dispose();

    if (taps < 4) {
      cakeMeshRef.current.geometry = new THREE.CylinderGeometry(2, 2, 1.5, 32, 1, false, 0, thetaLength);
      frostingMeshRef.current.geometry = new THREE.CylinderGeometry(2.1, 2.1, 0.5, 32, 1, false, 0, thetaLength);
      
      // Add "crumbs" effect
      if (sceneRef.current) {
        const crumbGeom = new THREE.BufferGeometry();
        const positions = new Float32Array(30 * 3);
        for (let i = 0; i < 30; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 2;
          positions[i * 3 + 1] = Math.random() * 2;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 2;
        }
        crumbGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const crumbMat = new THREE.PointsMaterial({ color: 0x8b4513, size: 0.1 });
        const crumbs = new THREE.Points(crumbGeom, crumbMat);
        sceneRef.current.add(crumbs);
        setTimeout(() => sceneRef.current?.remove(crumbs), 500);
      }
    } else {
      cakeMeshRef.current.visible = false;
      frostingMeshRef.current.visible = false;
    }
  }, [taps]);

  useEffect(() => {
    flamesRef.current.forEach((flame, i) => {
      if (flame) flame.visible = !candlesOut[i];
    });
  }, [candlesOut]);

  const handleCandleClick = (index: number) => {
    setCandlesOut(prev => {
      if (prev[index]) return prev;
      const next = [...prev];
      next[index] = true;
      if (next.every(c => c)) {
        setMessage("Now, tap the cake to cut it! 🍰");
      } else {
        setMessage("Nice! Blow out the rest! 🕯️");
      }
      return next;
    });
  };

  const handleCakeClick = () => {
    setCandlesOut(currentCandles => {
      if (!currentCandles.every(c => c)) {
        setMessage("Wait! Blow out all the candles first! 🕯️");
        return currentCandles;
      }
      
      setTaps(prevTaps => {
        if (prevTaps < 4) {
          const nextTaps = prevTaps + 1;
          if (nextTaps === 4) {
            setMessage("Perfect! You've finished the cake! 🎂✨");
            setTimeout(() => setShowBlackHole(true), 1500);
          } else {
            setMessage(`Great! Keep tapping to cut it! (${nextTaps}/4) 🍰`);
          }
          return nextTaps;
        }
        return prevTaps;
      });
      
      return currentCandles;
    });
  };

  useEffect(() => {
    if (showBlackHole) {
      setTimeout(onNext, 2000);
    }
  }, [showBlackHole, onNext]);

  return (
    <div className="min-h-screen bg-pink-50 relative overflow-hidden">
      <button onClick={onBack} className="absolute top-8 left-8 z-50 flex items-center gap-2 text-pink-600 font-medium hover:scale-105 transition-transform">
        <ArrowLeft size={20} /> Previous
      </button>

      <div className="absolute top-20 w-full text-center z-10">
        <motion.h2 
          key={message}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl md:text-3xl font-serif text-pink-700 px-4"
        >
          {message}
        </motion.h2>
      </div>

      <div ref={containerRef} className="w-full h-full" />

      <AnimatePresence>
        {showBlackHole && (
          <motion.div 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 50, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2, ease: "circIn" }}
            className="absolute inset-0 bg-black rounded-full z-[100] flex items-center justify-center"
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const WorldPage = ({ onNext, onBack }: { onNext: () => void, onBack: () => void }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    containerRef.current.appendChild(renderer.domElement);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Create a globe of images
    // Since I don't have 100 images, I'll use placeholders and repeat them
    const textureLoader = new THREE.TextureLoader();
    const radius = 5;
    const count = 100;

    for (let i = 0; i < count; i++) {
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;

      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(phi);

      const geometry = new THREE.PlaneGeometry(1.2, 1.2);
      const material = new THREE.MeshBasicMaterial({ 
        map: textureLoader.load(`https://picsum.photos/seed/${i + 100}/300/300`),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.lookAt(0, 0, 0);
      globeGroup.add(mesh);
    }

    camera.position.z = 12;

    let isDragging = false;
    let previousMouseX = 0;
    let previousMouseY = 0;

    const onMouseDown = (e: MouseEvent) => { isDragging = true; };
    const onMouseUp = () => { isDragging = false; };
    const onMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const deltaX = e.clientX - previousMouseX;
        const deltaY = e.clientY - previousMouseY;
        globeGroup.rotation.y += deltaX * 0.01;
        globeGroup.rotation.x += deltaY * 0.01;
      }
      previousMouseX = e.clientX;
      previousMouseY = e.clientY;
    };

    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);

    const animate = () => {
      requestAnimationFrame(animate);
      if (!isDragging) {
        globeGroup.rotation.y += 0.002;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      containerRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden flex flex-col items-center">
      <button onClick={onBack} className="absolute top-8 left-8 z-50 flex items-center gap-2 text-gray-400 font-medium hover:text-white transition-colors">
        <ArrowLeft size={20} /> Previous
      </button>

      <div className="absolute top-20 text-center z-10 px-4">
        <motion.h1 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-3xl md:text-5xl font-serif text-pink-400"
        >
          "You are my whole world, that you see"
        </motion.h1>
      </div>

      <div ref={containerRef} className="w-full h-[70vh] cursor-grab active:cursor-grabbing" />

      <div className="absolute bottom-10 flex flex-col items-center gap-6 z-10">
        <button 
          onClick={toggleMusic}
          className="p-4 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
        >
          {isPlaying ? <Volume2 size={24} /> : <VolumeX size={24} />}
        </button>
        
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onNext}
          className="px-8 py-4 bg-pink-600 hover:bg-pink-700 text-white rounded-full font-bold text-xl shadow-lg shadow-pink-600/20"
        >
          Serious Talk
        </motion.button>
      </div>

      <audio ref={audioRef} loop src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" />
    </div>
  );
};

const MarriagePage = ({ onBack }: { onBack: () => void }) => {
  return (
    <div className="min-h-screen bg-[#fff5f5] flex flex-col items-center justify-center relative overflow-hidden">
      <button onClick={onBack} className="absolute top-8 left-8 z-50 flex items-center gap-2 text-pink-600 font-medium hover:scale-105 transition-transform">
        <ArrowLeft size={20} /> Previous
      </button>

      <div className="absolute inset-0 pointer-events-none">
        {/* Simple bokeh effect */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.1, 0.3, 0.1] }}
            transition={{ duration: Math.random() * 3 + 2, repeat: Infinity }}
            className="absolute rounded-full bg-pink-200 blur-2xl"
            style={{
              width: Math.random() * 200 + 100,
              height: Math.random() * 200 + 100,
              top: Math.random() * 100 + '%',
              left: Math.random() * 100 + '%',
            }}
          />
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="relative w-80 h-80 md:w-96 md:h-96 flex items-center justify-center">
          {/* Ring/Flower Bokeh Circle */}
          <div className="absolute inset-0 border-8 border-pink-200 rounded-full animate-pulse" />
          <div className="absolute inset-4 border-4 border-pink-100 rounded-full" />
          
          {/* Love Letter */}
          <motion.div 
            whileHover={{ rotate: 0, scale: 1.05 }}
            className="w-64 h-80 bg-white shadow-2xl rounded-sm p-8 flex flex-col transform -rotate-3 transition-all cursor-pointer"
          >
            <div className="flex justify-between items-start mb-6">
              <Heart className="text-pink-500 fill-pink-500" size={24} />
              <div className="text-xs text-gray-400 font-mono">11.03.2026</div>
            </div>
            <div className="flex-1 font-serif text-gray-800 leading-relaxed">
              <p className="mb-4">My Dearest,</p>
              <p>Every moment with you feels like a dream I never want to wake up from. You are my light, my world, and my everything.</p>
              <p className="mt-4 font-bold text-pink-600 text-center text-xl">Will you marry me?</p>
            </div>
            <div className="mt-6 text-right font-serif italic text-pink-500">Forever Yours</div>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-12 text-center"
        >
          <h2 className="text-3xl font-serif text-pink-800 mb-2">A Lifetime of Happiness</h2>
          <p className="text-pink-600 italic">Together, forever.</p>
        </motion.div>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [page, setPage] = useState<'countdown' | 'cake' | 'world' | 'marriage'>('countdown');

  return (
    <div className="font-sans selection:bg-pink-200 selection:text-pink-900">
      <AnimatePresence mode="wait">
        {page === 'countdown' && (
          <motion.div key="countdown" exit={{ opacity: 0 }}>
            <CountdownPage onComplete={() => setPage('cake')} />
          </motion.div>
        )}
        {page === 'cake' && (
          <motion.div key="cake" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <CakePage onNext={() => setPage('world')} onBack={() => setPage('countdown')} />
          </motion.div>
        )}
        {page === 'world' && (
          <motion.div key="world" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <WorldPage onNext={() => setPage('marriage')} onBack={() => setPage('cake')} />
          </motion.div>
        )}
        {page === 'marriage' && (
          <motion.div key="marriage" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <MarriagePage onBack={() => setPage('world')} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
