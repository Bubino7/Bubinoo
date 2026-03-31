import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from "../components/shared/PageContainer";
import { IntroScene } from "../features/intro3d/IntroScene";
import { useIntroStateMachine } from '../features/intro3d/interaction.logic';

export function IntroPage() {
  const { state, direction, startIntro, handleKickInteraction } = useIntroStateMachine();
  const navigate = useNavigate();
  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Check WebGL support and prefers-reduced-motion
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebglSupported(false);
      }
    } catch (e) {
      setWebglSupported(false);
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  // Handle transition to home
  // TODO(INTRO-07): ball catch event + transition to /home
  useEffect(() => {
    if (state === 'transitionToHome') {
      const timer = setTimeout(() => {
        navigate('/home');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [state, navigate]);

  // Start intro automatically
  useEffect(() => {
    startIntro();
  }, [startIntro]);

  if (!webglSupported) {
    return (
      <PageContainer className="intro-fallback bg-gray-900 text-white min-h-screen flex flex-col items-center justify-center p-8">
        <h1 className="text-3xl font-bold mb-4">Welcome to Bubinoo Portfolio</h1>
        <p className="mb-8 text-gray-400">3D experience is not supported on your device.</p>
        <button 
          onClick={() => navigate('/home')}
          className="px-6 py-3 bg-blue-600 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Continue to Home
        </button>
      </PageContainer>
    );
  }

  // TODO(INTRO-09): mobile fallback (reduced effects / skip intro)
  // TODO(INTRO-14): SFX (kick/crowd/save)
  // TODO(INTRO-16): touch gesture controls variant

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', backgroundColor: '#000' }}>
      
      {/* The 3D Canvas */}
      <IntroScene state={state} direction={direction} reducedMotion={reducedMotion} />

      {/* UI Overlay */}
      <div 
        style={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          width: '100%', 
          height: '100%', 
          pointerEvents: 'none',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '2rem'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'flex-end', pointerEvents: 'auto' }}>
          <button 
            onClick={() => navigate('/home')}
            style={{
              padding: '0.5rem 1rem',
              background: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.4)',
              borderRadius: '8px',
              cursor: 'pointer',
              backdropFilter: 'blur(4px)'
            }}
          >
            Skip Intro
          </button>
        </div>

        {state === 'awaitingChoice' && (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-around', 
            pointerEvents: 'auto',
            marginBottom: '2rem'
          }}>
            <button 
              onClick={() => handleKickInteraction('left')}
              style={{
                padding: '1rem 2rem',
                fontSize: '1.25rem',
                fontWeight: 'bold',
                backgroundColor: 'white',
                color: 'black',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
              }}
            >
              Kick Left
            </button>
            <button 
              onClick={() => handleKickInteraction('right')}
              style={{
                padding: '1rem 2rem',
                fontSize: '1.25rem',
                fontWeight: 'bold',
                backgroundColor: 'white',
                color: 'black',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
              }}
            >
              Kick Right
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
