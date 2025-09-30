import React, { useState, useEffect, useRef } from 'react';

const WeatherScene = ({ scene, isActive, progress }) => {
  const { type, media } = scene;
  
  return (
    <div className="absolute inset-0 overflow-hidden transition-opacity duration-1000"
         style={{ opacity: isActive ? 1 : 0 }}>
      
      {/* Video or Image Background */}
      {media.type === 'video' ? (
        <video
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            transform: `scale(${1 + progress * 0.05}) translateY(${progress * 20}px)`
          }}
          src={media.src}
          poster={media.poster}
          autoPlay
          loop
          muted
          playsInline
        />
      ) : (
        <img
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            transform: `scale(${1 + progress * 0.05}) translateY(${progress * 20}px)`
          }}
          src={media.src}
          alt={scene.name}
        />
      )}
      
      {/*<div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/40" />*/}
      
      {/* Weather Effects Overlay - Rain and Snow particles */}
      <div className="absolute inset-0 pointer-events-none">
        {type === 'rainy' && <RainEffect />}
        {type === 'snowy' && <SnowEffect />}
        {type === 'stormy' && <StormEffect />}
      </div>
    </div>
  );
};

// Rain Effect
const RainEffect = () => {
  return (
    <div className="absolute inset-0">
      {[...Array(50)].map((_, i) => (
        <div
          key={i}
          className="absolute w-0.5 bg-blue-200 opacity-60"
          style={{
            left: `${Math.random() * 100}%`,
            top: `-20px`,
            height: `${20 + Math.random() * 30}px`,
            animation: `fall ${0.5 + Math.random() * 0.5}s linear infinite`,
            animationDelay: `${Math.random() * 2}s`
          }}
        />
      ))}
    </div>
  );
};

// Snow Effect
const SnowEffect = () => {
  return (
    <div className="absolute inset-0">
      {[...Array(50)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-white rounded-full opacity-80"
          style={{
            left: `${Math.random() * 100}%`,
            top: `-20px`,
            animation: `snowfall ${3 + Math.random() * 2}s linear infinite`,
            animationDelay: `${Math.random() * 3}s`
          }}
        />
      ))}
    </div>
  );
};

// Storm Effect
const StormEffect = () => {
  const [lightning, setLightning] = useState(false);
  
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        setLightning(true);
        setTimeout(() => setLightning(false), 100);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, []);
  
  return (
    <>
      <RainEffect />
      {lightning && (
        <div className="absolute inset-0 bg-white opacity-60 animate-pulse" />
      )}
    </>
  );
};

// Main Landing Page Component
const App = () => {
  const [currentScene, setCurrentScene] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const containerRef = useRef(null);

  // Weather scenes data with video/image backgrounds
  const scenes = [
    {
      type: 'sunny',
      name: 'Sunny',
      media: {
        type: 'image',                     
        src: '/weather/sunny.jpg', // Replace with your actual file path
        // For video: type: 'video', src: '/weather/sunny-beach.mp4', poster: '/weather/sunny-beach-poster.jpg'
      }
    },
    {
      type: 'rainy',
      name: 'Rainy',
      media: {
        type: 'image',
        src: '/weather/rainy.jpg', // Replace with your actual file path
      }
    },
    {
      type: 'snowy',
      name: 'Snowy',
      media: {
        type: 'image',
        src: '/weather/snowy.jpg', // Replace with your actual file path
      }
    },
    {
      type: 'stormy',
      name: 'Stormy',
      media: {
        type: 'image',
        src: '/weather/stormy.jpg', // Replace with your actual file path
      }
    },
    {
      type: 'sunset',
      name: 'Sunset',
      media: {
        type: 'image',
        src: '/weather/sunset.jpg', // Replace with your actual file path
      }
    }
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const scrollTop = window.scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight - windowHeight;
      
      const totalProgress = scrollTop / documentHeight;
      setScrollProgress(totalProgress);
      
      const sceneIndex = Math.min(
        Math.floor(totalProgress * scenes.length),
        scenes.length - 1
      );
      setCurrentScene(sceneIndex);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [scenes.length]);

  const handleRedirect = () => {
    // In your actual project, this will redirect to your main Weather Pro page
    window.location.href = '/app';
  };

  const handleLogoClick = () => {
    handleRedirect();
  };

  const sceneProgress = (scrollProgress * scenes.length) - currentScene;

  return (
    <div ref={containerRef} className="relative bg-black">
      {/* Secret Logo Button - Skip to App */}
      <button
        onClick={handleLogoClick}
        className="fixed top-8 left-8 z-50 group"
        title="Skip to Weather Pro"
      >
        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 
                      shadow-2xl shadow-cyan-500/50 flex items-center justify-center
                      transition-all duration-300 hover:scale-110 hover:rotate-12
                      animate-pulse hover:animate-none">
          <span className="text-3xl">😶‍🌫️</span>
          <div className="absolute inset-0 rounded-2xl bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
        </div>
        <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap
                      bg-slate-900 text-white px-3 py-1 rounded-lg text-xs font-medium
                      opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Skip to App →
        </div>
      </button>

      {/* Progress Indicator */}
      <div className="fixed top-8 right-8 z-50 flex flex-col items-end gap-2">
        <div className="bg-slate-900/80 backdrop-blur-xl px-4 py-2 rounded-xl border border-slate-700">
          <p className="text-white text-sm font-semibold">
            {scenes[currentScene]?.name || 'Loading...'}
          </p>
        </div>
        <div className="w-48 h-2 bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
            style={{ width: `${scrollProgress * 100}%` }}
          />
        </div>
      </div>

      {/* Scene Container */}
      <div className="relative min-h-[500vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          {scenes.map((scene, index) => (
            <WeatherScene
              key={index}
              scene={scene}
              isActive={currentScene === index}
              progress={currentScene === index ? sceneProgress : 0}
            />
          ))}
          
          {/* Center Title Overlay */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <div className="text-center"
                 style={{
                   opacity: 1
                 }}>
              <h1 className="text-8xl md:text-9xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-500 bg-clip-text text-transparent drop-shadow-2xl">
                Weather ChampSTK
              </h1>
              <p className="text-2xl md:text-3xl text-white font-medium drop-shadow-lg">
                Scroll to explore different weather worlds
              </p>
              <div className="mt-8 animate-bounce">
                <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center mx-auto">
                  <div className="w-1.5 h-3 bg-white rounded-full mt-2 animate-scroll" />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Navigation Button - Appears when journey complete */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center transition-opacity duration-500 z-10"
               style={{ 
                 opacity: scrollProgress > 0.9 ? 1 : 0,
                 pointerEvents: scrollProgress > 0.9 ? 'auto' : 'none'
               }}>
            <button
              onClick={handleRedirect}
              className="group relative bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-12 py-5 rounded-2xl font-bold text-xl shadow-2xl
                       hover:shadow-cyan-500/50 hover:scale-105 transition-all duration-300
                       hover:from-cyan-400 hover:to-blue-400">
              <span className="flex items-center gap-3">
                <span> 😶‍🌫️ Check Weather to Plan</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </span>
              <div className="absolute inset-0 rounded-2xl bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fall {
          to { transform: translateY(100vh); }
        }
        @keyframes snowfall {
          to { 
            transform: translateY(100vh) translateX(${Math.random() * 100 - 50}px);
          }
        }
        @keyframes scroll {
          0% { opacity: 0; transform: translateY(0); }
          40% { opacity: 1; }
          100% { opacity: 0; transform: translateY(16px); }
        }
      `}</style>
    </div>
  );
};

export default App;