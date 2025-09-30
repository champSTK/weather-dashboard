import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

// 3D Model Paths Configuration
const MODEL_PATHS = {
  main: '/models/main.glb',
  sunny: '/models/sunny.glb',
  cloudy: '/models/cloudy.glb',
  rainy: '/models/rainy.glb',
  snowy: '/models/snowy.glb',
  storm: '/models/storm.glb'
};

// Hero 3D Scene Component
const Hero3DScene = ({ darkMode, scrollProgress, isVisible }) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const modelRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const animationIdRef = useRef(null);

  useEffect(() => {
  if (!mountRef.current || !isVisible) return;

  const scene = new THREE.Scene();
  sceneRef.current = scene;
  
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 4;
  cameraRef.current = camera;
  
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  rendererRef.current = renderer;
  
  mountRef.current.innerHTML = '';
  mountRef.current.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
  scene.add(ambientLight);
  
  const spotLight = new THREE.SpotLight(0xffffff, 2);
  spotLight.position.set(10, 10, 10);
  scene.add(spotLight);
  
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
  directionalLight.position.set(-5, 5, 5);
  scene.add(directionalLight);
  
  const backLight = new THREE.DirectionalLight(0xffffff, 0.8);
  backLight.position.set(0, -5, -5);
  scene.add(backLight);

  // Main model
  const loader = new GLTFLoader();
  loader.load(
    MODEL_PATHS.main,
    (gltf) => {
      const model = gltf.scene;

      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.sub(center);
      
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = 3 / maxDim;
      model.scale.setScalar(scale);
      
      model.userData.baseScale = scale;
      modelRef.current = model;
      scene.add(model);
    },
    undefined,
    (error) => {
      console.log('Using fallback geometry');
    }
  );

  const handleResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', handleResize);

  const animate = () => {
    animationIdRef.current = requestAnimationFrame(animate);
    renderer.render(scene, camera);
  };
  animate();

  return () => {
    if (animationIdRef.current) cancelAnimationFrame(animationIdRef.current);
    window.removeEventListener('resize', handleResize);
    renderer.dispose();
    if (mountRef.current && mountRef.current.contains(renderer.domElement)) {
      mountRef.current.removeChild(renderer.domElement);
    }
  };
}, [darkMode, isVisible]);


  useEffect(() => {
    if (cameraRef.current && modelRef.current) {
      const targetZ = 4 - (scrollProgress * 2);
      cameraRef.current.position.z = targetZ;
      
      const baseScale = modelRef.current.userData.baseScale || 1;
      const scale = baseScale * (1 + (scrollProgress * 0.8));
      modelRef.current.scale.setScalar(scale);
    }
  }, [scrollProgress]);

  return <div ref={mountRef} className="fixed inset-0 w-full h-full" />;
};

// Weather Character Component
const WeatherCharacter = ({ condition, darkMode }) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const modelRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const animationIdRef = useRef(null);
  const mixerRef = useRef(null);
  const clockRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 3;
    camera.position.y = 0.5;
    cameraRef.current = camera;
    
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(400, 600);
    renderer.setClearColor(0x000000, 0);
    rendererRef.current = renderer;
    
    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    
    const spotLight = new THREE.SpotLight(0xffffff, 1);
    spotLight.position.set(10, 10, 10);
    scene.add(spotLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(-5, 5, 5);
    scene.add(directionalLight);

    const clock = new THREE.Clock();
    clockRef.current = clock;
    
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      
      if (mixerRef.current) {
        const delta = clockRef.current.getDelta();
        mixerRef.current.update(delta);
      }
      
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (mixerRef.current) {
        mixerRef.current.stopAllAction();
        mixerRef.current = null;
      }
      renderer.dispose();
      if (mountRef.current) {
        mountRef.current.innerHTML = '';
      }
    };
  }, []);

  useEffect(() => {
    if (!sceneRef.current) return;

    if (modelRef.current) {
      sceneRef.current.remove(modelRef.current);
      modelRef.current.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(m => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
      modelRef.current = null;
    }

    if (mixerRef.current) {
      mixerRef.current.stopAllAction();
      mixerRef.current = null;
    }

    if (mountRef.current && rendererRef.current) {
      const canvas = rendererRef.current.domElement;
      if (mountRef.current.contains(canvas)) {
        mountRef.current.removeChild(canvas);
      }
      mountRef.current.appendChild(canvas);
    }

    const modelPath = MODEL_PATHS[condition] || MODEL_PATHS.cloudy;
    const loader = new GLTFLoader();
    
    loader.load(
      modelPath,
      (gltf) => {
        const model = gltf.scene;
        
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);
        
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 2 / maxDim;
        model.scale.setScalar(scale);
        
        modelRef.current = model;
        sceneRef.current.add(model);
        
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model);
          mixerRef.current = mixer;
          
          gltf.animations.forEach((clip) => {
            mixer.clipAction(clip).play();
          });
        }
      },
      (progress) => {
        console.log(`Loading ${condition} model: ${(progress.loaded / progress.total * 100).toFixed(2)}%`);
      },
      (error) => {
        console.error(`Error loading ${condition} model:`, error);
        createFallbackModel();
      }
    );
  }, [condition]);

  const createFallbackModel = () => {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({ 
      color: darkMode ? 0x60a5fa : 0x3b82f6 
    });
    const cube = new THREE.Mesh(geometry, material);
    
    modelRef.current = cube;
    sceneRef.current.add(cube);
  };

  return (
    <div ref={mountRef} className="w-full h-full flex items-center justify-center" />
  );
};

// Main App Component
const App = () => {
  const [darkMode, setDarkMode] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showMainApp, setShowMainApp] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [currentTime, setCurrentTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [weatherHistory, setWeatherHistory] = useState([]);
  const searchTimeoutRef = useRef(null);
  const mainAppRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const windowHeight = window.innerHeight;
      
      const progress = Math.min(scrollPosition / windowHeight, 1);
      setScrollProgress(progress);
      
      setIsHeroVisible(scrollPosition < windowHeight * 1.5);
      
      if (progress >= 0.95) {
        setShowMainApp(true);
      } else {
        setShowMainApp(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToMainApp = () => {
    mainAppRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getCountryFlag = (countryCode) => {
    if (!countryCode) return '🌍';
    const codePoints = countryCode
      .toUpperCase()
      .split('')
      .map(char => 127397 + char.charCodeAt());
    return String.fromCodePoint(...codePoints);
  };

  const getWeatherCondition = (code) => {
    if (code === 0) return 'sunny';
    if (code >= 1 && code <= 3) return 'cloudy';
    if (code >= 51 && code <= 67) return 'rainy';
    if (code >= 71 && code <= 77) return 'snowy';
    if (code >= 95 && code <= 99) return 'storm';
    return 'cloudy';
  };

  const getWeatherIcon = (condition) => {
    const icons = {
      sunny: '☀️',
      cloudy: '☁️',
      rainy: '🌧️',
      snowy: '🌨️',
      storm: '⛈️'
    };
    return icons[condition] || '☁️';
  };

  const fetchSuggestions = async (searchText) => {
    if (!searchText.trim() || searchText.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchText)}&count=5&language=en&format=json`
      );
      const data = await response.json();

      if (data.results && data.results.length > 0) {
        setSuggestions(data.results);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (err) {
      console.error('Error fetching suggestions:', err);
      setSuggestions([]);
    }
  };

  const handleCityChange = (e) => {
    const value = e.target.value;
    setCity(value);
    setSelectedIndex(-1);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      fetchSuggestions(value);
    }, 300);
  };

  const handleSuggestionClick = (suggestion) => {
    const cityName = `${suggestion.name}, ${suggestion.country}`;
    setCity(cityName);
    setShowSuggestions(false);
    setSuggestions([]);
    
    const historyItem = {
      name: suggestion.name,
      country: suggestion.country,
      countryCode: suggestion.country_code,
      lat: suggestion.latitude,
      lon: suggestion.longitude,
      timestamp: Date.now()
    };
    
    setWeatherHistory(prev => {
      const filtered = prev.filter(item => 
        !(item.name === suggestion.name && item.country === suggestion.country)
      );
      return [historyItem, ...filtered].slice(0, 5);
    });
    
    fetchWeatherByCoords(suggestion.latitude, suggestion.longitude, cityName);
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) {
      if (e.key === 'Enter') {
        handleSearch();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => 
        prev < suggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        handleSuggestionClick(suggestions[selectedIndex]);
      } else {
        handleSearch();
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const fetchWeatherByCoords = async (lat, lon, cityName, timezone) => {
    setLoading(true);
    setError('');

    try {
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,apparent_temperature,precipitation&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=${timezone || 'auto'}&forecast_days=7`
      );
      
      if (!weatherRes.ok) {
        throw new Error('Weather fetch failed');
      }
      
      const weatherData = await weatherRes.json();

      if (!weatherData.current) {
        throw new Error('Invalid weather data');
      }

      const condition = getWeatherCondition(weatherData.current.weather_code);

      const forecast = weatherData.daily.time.slice(0, 7).map((date, index) => ({
        date: new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        maxTemp: Math.round(weatherData.daily.temperature_2m_max[index]),
        minTemp: Math.round(weatherData.daily.temperature_2m_min[index]),
        condition: getWeatherCondition(weatherData.daily.weather_code[index]),
        icon: getWeatherIcon(getWeatherCondition(weatherData.daily.weather_code[index]))
      }));

      setWeather({
        city: cityName,
        temperature: Math.round(weatherData.current.temperature_2m),
        feelsLike: Math.round(weatherData.current.apparent_temperature),
        humidity: weatherData.current.relative_humidity_2m,
        windSpeed: Math.round(weatherData.current.wind_speed_10m),
        precipitation: weatherData.current.precipitation || 0,
        condition,
        icon: getWeatherIcon(condition),
        forecast,
        timezone: weatherData.timezone
      });
    } catch (err) {
      console.error('Weather fetch error:', err);
      setError(`Failed to fetch weather data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!weather?.timezone) return;
    
    const updateTime = () => {
      try {
        const timeString = new Date().toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
          timeZone: weather.timezone
        });
        setCurrentTime(timeString);
      } catch (err) {
        console.error('Error updating time:', err);
      }
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    
    return () => clearInterval(interval);
  }, [weather?.timezone]);

  const fetchWeather = async (searchCity) => {
    if (!searchCity.trim()) {
      setError('Please enter a city name');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchCity)}&count=1&language=en&format=json`
      );
      
      if (!geoRes.ok) {
        throw new Error('Geocoding failed');
      }
      
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError('City not found. Try another city name.');
        setLoading(false);
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];
      await fetchWeatherByCoords(latitude, longitude, `${name}, ${country}`);
    } catch (err) {
      console.error('Weather fetch error:', err);
      setError(`Failed to fetch weather data: ${err.message}`);
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setShowSuggestions(false);
    fetchWeather(city);
  };

  return (
    <div className={`transition-all duration-700 ${
      darkMode 
        ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
        : 'bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50'
    }`}>
      <section className="relative h-[200vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          <div 
            className="absolute inset-0 transition-opacity duration-700"
            style={{ 
              opacity: Math.max(0, 1 - (scrollProgress * 1.2)),
              mixBlendMode: scrollProgress > 0.5 ? 'normal' : 'normal'
            }}
          >
            {isHeroVisible && <Hero3DScene darkMode={darkMode} scrollProgress={scrollProgress} isVisible={isHeroVisible} />}
          </div>
          
          <div className="fixed inset-0 overflow-hidden pointer-events-none">
            <div className={`absolute top-20 left-20 w-72 h-72 rounded-full blur-3xl transition-opacity duration-1000 ${
              darkMode ? 'bg-cyan-500' : 'bg-cyan-300'
            }`} style={{ opacity: 0.2 * (1 - scrollProgress) }}></div>
            <div className={`absolute bottom-20 right-20 w-96 h-96 rounded-full blur-3xl transition-opacity duration-1000 ${
              darkMode ? 'bg-blue-500' : 'bg-blue-300'
            }`} style={{ opacity: 0.2 * (1 - scrollProgress) }}></div>
          </div>

          <div className="relative z-20 h-full flex flex-col items-center justify-center px-8">
            <div 
              className="text-center transition-all duration-700"
              style={{
                opacity: Math.max(0, 1 - scrollProgress * 1.5),
                transform: `translateY(${scrollProgress * -50}px) scale(${1 - scrollProgress * 0.2})`
              }}
            >
              <div className="absolute top-8 right-8">
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={`group relative px-6 py-3 rounded-2xl font-semibold transition-all duration-500 overflow-hidden ${
                    darkMode
                      ? 'bg-slate-800/80 text-white hover:bg-slate-700 border border-slate-700 backdrop-blur-xl'
                      : 'bg-white/80 text-slate-900 hover:bg-gray-50 border border-gray-200 shadow-lg backdrop-blur-xl'
                  }`}
                >
                  <span className="relative z-10 flex items-center gap-2">
                    {darkMode ? '☀️' : '🌙'}
                  </span>
                </button>
              </div>

              <div className={`inline-flex w-24 h-24 rounded-3xl items-center justify-center mb-8 ${
                darkMode 
                  ? 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-2xl shadow-cyan-500/50' 
                  : 'bg-gradient-to-br from-cyan-400 to-blue-500 shadow-2xl shadow-cyan-400/50'
              } animate-float`}>
                <span className="text-5xl">😶‍🌫️</span>
              </div>

              <h1 className={`text-8xl md:text-9xl font-bold mb-6 bg-gradient-to-r ${
                darkMode 
                  ? 'from-cyan-400 via-blue-400 to-cyan-500' 
                  : 'from-cyan-600 via-blue-600 to-cyan-700'
              } bg-clip-text text-transparent animate-gradient`}>
                Weather ChampSTK
              </h1>

              <p className={`text-2xl md:text-3xl font-medium mb-12 ${
                darkMode ? 'text-slate-300' : 'text-slate-700'
              }`}>
                Your trusted weather companion for real-time forecasts
              </p>

              <button
                onClick={scrollToMainApp}
                className={`group relative px-8 py-4 rounded-xl font-semibold text-base transition-all duration-300 overflow-hidden ${
                  darkMode
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-900 hover:from-cyan-400 hover:to-blue-400 shadow-2xl shadow-cyan-500/50'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 shadow-2xl shadow-cyan-400/50'
                } hover:scale-105`}
              >
                <span className="relative z-10 flex items-center gap-2">
                  Explore Weather
                  <span className="group-hover:translate-x-1 transition-transform text-sm">→</span>
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>

              <div className="mt-16 flex flex-col items-center animate-bounce">
                <p className={`text-sm font-medium mb-2 ${
                  darkMode ? 'text-slate-400' : 'text-slate-600'
                }`}>
                  Scroll to explore
                </p>
                <div className={`w-6 h-10 border-2 rounded-full flex justify-center ${
                  darkMode ? 'border-slate-600' : 'border-slate-400'
                }`}>
                  <div className={`w-1.5 h-3 rounded-full mt-2 ${
                    darkMode ? 'bg-cyan-400' : 'bg-cyan-600'
                  } animate-scroll`}></div>
                </div>
              </div>
            </div>
          </div>
          
          <div 
            className="absolute inset-0"
            style={{
              opacity: Math.max(0, scrollProgress - 0.2) * 1.3,
              transform: `translateY(${Math.max(0, (1 - scrollProgress) * 100)}px)`,
              clipPath: scrollProgress > 0.5 ? `circle(${50 + (scrollProgress - 0.5) * 200}% at 50% 50%)` : 'none'
            }}
          >
            <div className="h-full flex items-start justify-center pt-20">
              <div className={`w-full max-w-7xl px-8 transition-all duration-700 ${
                scrollProgress > 0.7 ? 'pointer-events-auto' : ''
              }`}>
                <div className={`rounded-3xl p-8 backdrop-blur-xl border ${
                  darkMode 
                    ? 'bg-slate-800/60 border-slate-700/50' 
                    : 'bg-white/60 border-white/50'
                } shadow-2xl`}>
                  <div className="text-center">
                    <h3 className={`text-3xl font-bold mb-2 ${
                      darkMode ? 'text-white' : 'text-slate-900'
                    }`}>
                      Real-Time Weather Dashboard
                    </h3>
                    <p className={`text-lg ${
                      darkMode ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      Search any city worldwide for instant weather updates
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section ref={mainAppRef} className={`relative min-h-screen transition-all duration-700 ${
        darkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50'
      }`}>
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className={`absolute top-20 left-20 w-72 h-72 rounded-full blur-3xl opacity-20 ${
            darkMode ? 'bg-cyan-500' : 'bg-cyan-300'
          }`}></div>
          <div className={`absolute bottom-20 right-20 w-96 h-96 rounded-full blur-3xl opacity-20 ${
            darkMode ? 'bg-blue-500' : 'bg-blue-300'
          }`}></div>
        </div>

        <div className="relative z-10">
          <div className="p-8 flex justify-between items-center border-b backdrop-blur-xl" style={{
            borderColor: darkMode ? 'rgba(148, 163, 184, 0.1)' : 'rgba(203, 213, 225, 0.3)'
          }}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                darkMode 
                  ? 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/30' 
                  : 'bg-gradient-to-br from-cyan-400 to-blue-500 shadow-xl shadow-cyan-400/40'
              }`}>
                <span className="text-2xl">😶‍🌫️</span>
              </div>
              <div>
                <h1 className={`text-3xl font-bold bg-gradient-to-r ${
                  darkMode 
                    ? 'from-cyan-400 to-blue-400' 
                    : 'from-cyan-600 to-blue-600'
                } bg-clip-text text-transparent`}>
                  Weather ChampSTK
                </h1>
                <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  Real-time global weather monitoring
                </p>
              </div>
            </div>
            
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`group relative px-6 py-3 rounded-2xl font-semibold transition-all duration-500 overflow-hidden ${
                darkMode
                  ? 'bg-slate-800 text-white hover:bg-slate-700 border border-slate-700'
                  : 'bg-white text-slate-900 hover:bg-gray-50 border border-gray-200 shadow-lg'
              }`}
            >
              <span className="relative z-10 flex items-center gap-2">
                {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
              </span>
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
                darkMode 
                  ? 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10' 
                  : 'bg-gradient-to-r from-cyan-400/10 to-blue-400/10'
              }`}></div>
            </button>
          </div>

          <div className="px-8 pt-8 pb-6">
            <div className="max-w-3xl mx-auto relative">
              <div className="relative">
                <div className={`absolute inset-0 rounded-3xl blur-xl opacity-30 ${
                  darkMode ? 'bg-gradient-to-r from-cyan-500 to-blue-500' : 'bg-gradient-to-r from-cyan-400 to-blue-400'
                }`}></div>
                
                <div className="relative flex gap-3">
                  <div className="flex-1 relative">
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 pointer-events-none">
                      <span className="text-2xl">🔍</span>
                    </div>
                    
                    <input
                      type="text"
                      value={city}
                      onChange={handleCityChange}
                      onKeyDown={handleKeyDown}
                      onFocus={() => city.length >= 2 && suggestions.length > 0 && setShowSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                      placeholder="Search for any city or country..."
                      className={`w-full pl-16 pr-8 py-5 rounded-2xl font-medium text-lg transition-all duration-300 focus:outline-none focus:ring-2 ${
                        darkMode
                          ? 'bg-slate-800/90 text-white placeholder-slate-500 focus:ring-cyan-500 border border-slate-700 backdrop-blur-xl'
                          : 'bg-white/90 text-slate-900 placeholder-gray-400 focus:ring-cyan-500 border border-gray-200 backdrop-blur-xl shadow-2xl'
                      }`}
                    />

                    {showSuggestions && suggestions.length > 0 && (
                      <div className={`absolute top-full mt-2 w-full rounded-2xl overflow-hidden border backdrop-blur-xl z-50 ${
                        darkMode 
                          ? 'bg-slate-800/95 border-slate-700 shadow-2xl' 
                          : 'bg-white/95 border-gray-200 shadow-2xl'
                      }`}>
                        {suggestions.map((suggestion, index) => (
                          <div
                            key={`${suggestion.id}-${index}`}
                            onClick={() => handleSuggestionClick(suggestion)}
                            className={`px-6 py-4 cursor-pointer transition-all duration-200 ${
                              selectedIndex === index
                                ? darkMode
                                  ? 'bg-cyan-500/20 border-l-4 border-cyan-500'
                                  : 'bg-cyan-50 border-l-4 border-cyan-500'
                                : darkMode
                                ? 'hover:bg-slate-700/50'
                                : 'hover:bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                                  {suggestion.name}
                                </p>
                                <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                                  {suggestion.admin1 && `${suggestion.admin1}, `}{suggestion.country}
                                </p>
                              </div>
                              <span className="text-xl">{getCountryFlag(suggestion.country_code)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={handleSearch}
                    disabled={loading}
                    className={`relative px-10 py-5 rounded-2xl font-bold text-lg transition-all duration-300 overflow-hidden group ${
                      darkMode
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-900 hover:from-cyan-400 hover:to-blue-400 shadow-lg shadow-cyan-500/30'
                        : 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 shadow-2xl shadow-cyan-400/40'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <span className="relative z-10">{loading ? '⏳' : '→'}</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </button>
                </div>
              </div>
              
              {error && (
                <div className={`mt-4 p-4 rounded-2xl border animate-shake ${
                  darkMode 
                    ? 'bg-red-500/10 border-red-500/30 text-red-400' 
                    : 'bg-red-50 border-red-200 text-red-600'
                }`}>
                  <p className="font-medium flex items-center gap-2">
                    <span>❌</span> {error}
                  </p>
                </div>
              )}
              
              {!showSuggestions && weatherHistory.length > 0 && !weather && (
                <div className="mt-6">
                  <p className={`text-sm font-semibold mb-3 ${darkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                    Recent Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {weatherHistory.map((item, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setCity(`${item.name}, ${item.country}`);
                          fetchWeatherByCoords(item.lat, item.lon, `${item.name}, ${item.country}`);
                        }}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:scale-105 ${
                          darkMode
                            ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                            : 'bg-white text-slate-700 hover:bg-gray-50 border border-gray-200 shadow-md'
                        }`}
                      >
                        <span className="mr-2">{getCountryFlag(item.countryCode)}</span>
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {loading && !weather && (
            <div className="px-8 pb-8">
              <div className="max-w-7xl mx-auto flex gap-8 flex-col lg:flex-row">
                <div className="lg:flex-[7] w-full">
                  <div className={`relative rounded-3xl p-10 transition-all duration-500 border overflow-hidden ${
                    darkMode
                      ? 'bg-slate-800/40 backdrop-blur-2xl border-slate-700/50'
                      : 'bg-white/60 backdrop-blur-2xl border-white/50'
                  }`}>
                    <div className="animate-pulse space-y-8">
                      <div className={`h-12 w-2/3 rounded-xl ${darkMode ? 'bg-slate-700' : 'bg-gray-200'}`}></div>
                      <div className="flex gap-8">
                        <div className={`w-32 h-32 rounded-3xl ${darkMode ? 'bg-slate-700' : 'bg-gray-200'}`}></div>
                        <div className="flex-1 space-y-4">
                          <div className={`h-20 w-1/2 rounded-xl ${darkMode ? 'bg-slate-700' : 'bg-gray-200'}`}></div>
                          <div className={`h-8 w-1/3 rounded-xl ${darkMode ? 'bg-slate-700' : 'bg-gray-200'}`}></div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[1,2,3,4].map(i => (
                          <div key={i} className={`h-24 rounded-2xl ${darkMode ? 'bg-slate-700' : 'bg-gray-200'}`}></div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="lg:flex-[3] w-full">
                  <div className={`relative rounded-3xl overflow-hidden transition-all duration-500 h-full min-h-[700px] border flex items-center justify-center ${
                    darkMode
                      ? 'bg-slate-800/40 backdrop-blur-2xl border-slate-700/50'
                      : 'bg-white/60 backdrop-blur-2xl border-white/50'
                  }`}>
                    <div className="text-center">
                      <div className={`w-20 h-20 rounded-full border-4 border-t-transparent animate-spin mx-auto mb-4 ${
                        darkMode ? 'border-cyan-500' : 'border-cyan-600'
                      }`}></div>
                      <p className={`text-lg font-semibold ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        Loading weather data...
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {weather && (
            <div className="px-8 pb-8">
              <div className="max-w-7xl mx-auto flex gap-8 flex-col lg:flex-row">
                <div className="lg:flex-[7] w-full">
                  <div className={`relative rounded-3xl p-10 transition-all duration-500 border overflow-hidden ${
                    darkMode
                      ? 'bg-slate-800/40 backdrop-blur-2xl border-slate-700/50 shadow-2xl'
                      : 'bg-white/60 backdrop-blur-2xl border-white/50 shadow-2xl'
                  }`}>
                    <div className={`absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-10 ${
                      darkMode ? 'bg-gradient-to-br from-cyan-500 to-blue-500' : 'bg-gradient-to-br from-cyan-300 to-blue-300'
                    }`}></div>

                    <div className="relative z-10">
                      <div className="mb-8">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-2xl">📍</span>
                          <h2 className={`text-6xl font-bold ${
                            darkMode ? 'text-white' : 'text-slate-900'
                          }`}>
                            {weather.city}
                          </h2>
                        </div>
                        <div className="pl-11 space-y-1">
                          <p className={`text-lg ${darkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                            {new Date().toLocaleDateString('en-US', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          </p>
                          {currentTime && (
                            <p className={`text-2xl font-semibold flex items-center gap-2 ${
                              darkMode ? 'text-cyan-400' : 'text-cyan-600'
                            }`}>
                              <span className="text-xl">🕐</span>
                              {currentTime}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mb-10 flex items-center gap-8">
                        <div className={`w-32 h-32 rounded-3xl flex items-center justify-center ${
                          darkMode 
                            ? 'bg-gradient-to-br from-slate-700/50 to-slate-800/50' 
                            : 'bg-gradient-to-br from-white/80 to-gray-50/80'
                        } backdrop-blur-xl border ${
                          darkMode ? 'border-slate-600/50' : 'border-gray-200/50'
                        } shadow-xl`}>
                          <span className="text-7xl">{weather.icon}</span>
                        </div>
                        <div>
                          <div className={`text-9xl font-bold bg-gradient-to-br ${
                            darkMode 
                              ? 'from-cyan-400 via-blue-400 to-cyan-500' 
                              : 'from-cyan-600 via-blue-600 to-cyan-700'
                          } bg-clip-text text-transparent leading-none mb-2`}>
                            {weather.temperature}°
                          </div>
                          <p className={`text-3xl font-semibold capitalize ${
                            darkMode ? 'text-slate-300' : 'text-slate-700'
                          }`}>
                            {weather.condition}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        {[
                          { icon: '🌡️', label: 'Temperature', value: `${weather.temperature}°C`, gradient: 'from-orange-500 to-red-500' },
                          { icon: '🤚', label: 'Feels Like', value: `${weather.feelsLike}°C`, gradient: 'from-purple-500 to-pink-500' },
                          { icon: '💧', label: 'Humidity', value: `${weather.humidity}%`, gradient: 'from-blue-500 to-cyan-500' },
                          { icon: '💨', label: 'Wind Speed', value: `${weather.windSpeed} km/h`, gradient: 'from-emerald-500 to-teal-500' }
                        ].map((item, index) => (
                          <div
                            key={index}
                            className={`relative p-5 rounded-2xl transition-all duration-300 hover:scale-105 cursor-pointer overflow-hidden group ${
                              darkMode 
                                ? 'bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600/30' 
                                : 'bg-white/60 hover:bg-white/80 border border-gray-200/50 shadow-lg'
                            } backdrop-blur-xl`}
                          >
                            <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                            <div className="relative z-10">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-2xl">{item.icon}</span>
                                <p className={`text-xs font-medium ${
                                  darkMode ? 'text-slate-400' : 'text-gray-600'
                                }`}>
                                  {item.label}
                                </p>
                              </div>
                              <p className={`text-2xl font-bold bg-gradient-to-br ${item.gradient} bg-clip-text text-transparent`}>
                                {item.value}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-8">
                        <h3 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                          7-Day Forecast
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                          {weather.forecast && weather.forecast.map((day, index) => (
                            <div
                              key={index}
                              className={`relative p-4 rounded-2xl transition-all duration-300 hover:scale-105 cursor-pointer overflow-hidden group ${
                                darkMode 
                                  ? 'bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600/30' 
                                  : 'bg-white/60 hover:bg-white/80 border border-gray-200/50 shadow-lg'
                              } backdrop-blur-xl text-center`}
                            >
                              <div className={`absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                              <div className="relative z-10">
                                <p className={`text-xs font-semibold mb-2 ${darkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                                  {day.date}
                                </p>
                                <div className="text-4xl mb-2">{day.icon}</div>
                                <div className="space-y-1">
                                  <p className={`text-lg font-bold ${darkMode ? 'text-cyan-400' : 'text-cyan-600'}`}>
                                    {day.maxTemp}°
                                  </p>
                                  <p className={`text-sm ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>
                                    {day.minTemp}°
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:flex-[3] w-full">
                  <div className={`relative rounded-3xl overflow-hidden transition-all duration-500 h-full min-h-[700px] border ${
                    darkMode
                      ? 'bg-slate-800/40 backdrop-blur-2xl border-slate-700/50 shadow-2xl'
                      : 'bg-white/60 backdrop-blur-2xl border-white/50 shadow-2xl'
                  }`}>
                    <div className={`absolute inset-0 bg-gradient-to-br ${
                      darkMode 
                        ? 'from-cyan-500/5 via-transparent to-blue-500/5' 
                        : 'from-cyan-400/10 via-transparent to-blue-400/10'
                    }`}></div>
                    
                    <div className="relative z-10 h-full">
                      <WeatherCharacter condition={weather.condition} darkMode={darkMode} />
                    </div>
                    
                    <div className={`absolute bottom-6 left-6 right-6 p-4 rounded-2xl backdrop-blur-xl border ${
                      darkMode 
                        ? 'bg-slate-800/80 border-slate-700/50' 
                        : 'bg-white/80 border-gray-200/50'
                    }`}>
                      <p className={`text-center font-semibold text-lg capitalize mb-1 ${
                        darkMode ? 'text-cyan-400' : 'text-cyan-600'
                      }`}>
                        {weather.condition} Weather
                      </p>
                      <p className={`text-center text-xs ${darkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                        3D Interactive Model
                      </p>
                    </div>
                    
                    <div className={`absolute top-6 left-6 right-6 p-3 rounded-xl backdrop-blur-xl border ${
                      darkMode 
                        ? 'bg-slate-800/70 border-slate-700/50' 
                        : 'bg-white/70 border-gray-200/50'
                    }`}>
                      <p className={`text-xs font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        {weather.condition === 'sunny' && '☀️ Perfect day for outdoor activities!'}
                        {weather.condition === 'rainy' && '☔ Don\'t forget your umbrella!'}
                        {weather.condition === 'snowy' && '❄️ Bundle up, it\'s cold outside!'}
                        {weather.condition === 'cloudy' && '☁️ Great day for a walk!'}
                        {weather.condition === 'storm' && '⚡ Stay safe indoors!'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes scroll {
          0% { opacity: 0; transform: translateY(0); }
          40% { opacity: 1; }
          100% { opacity: 0; transform: translateY(16px); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
        .animate-scroll {
          animation: scroll 2s ease-in-out infinite;
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default App;