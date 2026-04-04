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
  const [fadeToBlack, setFadeToBlack] = useState(false);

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
      setFadeToBlack(true);
      const timer = setTimeout(() => {
        navigate('/home');
      }, 1000); // 1 second fade before navigate
      return () => clearTimeout(timer);
    }
  }, [state, navigate]);

  // Start intro automatically only ONCE on mount
  useEffect(() => {
    startIntro();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', backgroundColor: 'var(--color-bg)' }}>

      {/* The 3D Canvas */}
      <IntroScene state={state} direction={direction} reducedMotion={reducedMotion} onKick={handleKickInteraction} />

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
            className="skip-intro-btn"
            onClick={() => navigate('/home')}
          >
            Skip Intro
          </button>
        </div>

        <div style={{
          position: 'absolute',
          bottom: '15%',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'var(--color-bg-elevated)',
          padding: '1rem 2rem',
          border: '2px solid var(--color-border)',
          borderRadius: '12px',
          color: 'var(--color-text)',
          fontSize: '1.25rem',
          fontWeight: 'bold',
          boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
          textAlign: 'center',
          pointerEvents: 'none',
          opacity: state === 'missMoment' || state === 'missCover' ? 1 : 0,
          transition: 'opacity 0.4s ease-out',
          zIndex: 45
        }}>
          Come on.. You can do better. Try again!
        </div>

        {/* Hides ball/GK/camera reset after a miss */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'var(--color-bg)',
            opacity: state === 'missCover' || state === 'idle' ? 1 : 0,
            transition:
              state === 'missCover' || state === 'idle'
                ? 'opacity 0.12s ease-in'
                : 'opacity 0.35s ease-out',
            pointerEvents: 'none',
            zIndex: 40
          }}
        />

        {/* Global fade out overlay to home page */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'var(--color-bg)',
          opacity: fadeToBlack ? 1 : 0,
          transition: 'opacity 1s ease-in-out',
          pointerEvents: 'none',
          zIndex: 100
        }} />

        {state === 'awaitingChoice' && (
          <div className="mobile-only-btn" style={{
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
                backgroundColor: 'var(--color-button-bg)',
                color: 'var(--color-button-text)',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
                transition: 'background-color 0.2s ease'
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
                backgroundColor: 'var(--color-button-bg)',
                color: 'var(--color-button-text)',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
                transition: 'background-color 0.2s ease'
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
