import { useEffect, useRef } from 'react';
import { playCollectSound, playExplosionSound, unlockAudio } from '../game/audio';
import {
  createInitialEffectsState,
  processCollisions,
  updateGameEffects,
} from '../game/collision';
import {
  clampDeltaTime,
  createEmptyInput,
  createInitialPhysics,
  rescaleSceneKeepingSubmarine,
  updateSubmarine,
  updateSubmarineAnimation,
  type InputState,
} from '../game/engine';
import { renderOceanScene } from '../game/renderer';
import { createSceneLayout } from '../game/sceneData';
import type { SceneLayout } from '../game/types';

interface GameCanvasProps {
  isPlaying: boolean;
  isGameOver: boolean;
  resetKey: number;
  onBottleCollected: (points: number) => void;
  onMineHit: () => void;
}

const ARROW_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

function mapKeyToInput(code: string, input: InputState, pressed: boolean): boolean {
  switch (code) {
    case 'ArrowUp':
      input.up = pressed;
      return true;
    case 'ArrowDown':
      input.down = pressed;
      return true;
    case 'ArrowLeft':
      input.left = pressed;
      return true;
    case 'ArrowRight':
      input.right = pressed;
      return true;
    default:
      return false;
  }
}

function resetInput(input: InputState): void {
  input.up = false;
  input.down = false;
  input.left = false;
  input.right = false;
}

/**
 * Full-viewport DPR-aware HTML5 canvas running the Ocean Cleanup game loop.
 * Handles responsive resizing, requestAnimationFrame animations (floating
 * submarine, spinning propeller, moving bubble trail, floating/rocking
 * bottles), arrow-key steering, collision detection, visual bursts, and
 * user-gesture-gated Web Audio sound effects.
 */
export function GameCanvas({
  isPlaying,
  isGameOver,
  resetKey,
  onBottleCollected,
  onMineHit,
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SceneLayout | null>(null);
  const effectsRef = useRef(createInitialEffectsState());
  const isPlayingRef = useRef<boolean>(isPlaying);
  const isGameOverRef = useRef<boolean>(isGameOver);
  const onBottleCollectedRef = useRef(onBottleCollected);
  const onMineHitRef = useRef(onMineHit);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    isGameOverRef.current = isGameOver;
  }, [isGameOver]);

  useEffect(() => {
    onBottleCollectedRef.current = onBottleCollected;
  }, [onBottleCollected]);

  useEffect(() => {
    onMineHitRef.current = onMineHit;
  }, [onMineHit]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const input = createEmptyInput();
    const physics = createInitialPhysics();
    let rafId: number | null = null;
    let lastTimestamp: number | null = null;

    const resizeAndRebuildScene = (preserveActiveEntities: boolean) => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(320, Math.floor(rect.width));
      const height = Math.max(320, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const previousScene = sceneRef.current;
      const nextScene = createSceneLayout(width, height);
      if (preserveActiveEntities) {
        rescaleSceneKeepingSubmarine(previousScene, nextScene);
      }

      sceneRef.current = nextScene;
      renderOceanScene(ctx, nextScene, effectsRef.current);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isPlayingRef.current || isGameOverRef.current) return;
      if (ARROW_KEYS.has(event.key)) {
        event.preventDefault();
        unlockAudio();
        mapKeyToInput(event.key, input, true);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (ARROW_KEYS.has(event.key)) {
        if (isPlayingRef.current) {
          event.preventDefault();
        }
        mapKeyToInput(event.key, input, false);
      }
    };

    const handleReleaseAllKeys = () => {
      resetInput(input);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        resetInput(input);
        lastTimestamp = null;
      }
    };

    const gameLoop = (timestamp: number) => {
      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
      }
      const dt = clampDeltaTime((timestamp - lastTimestamp) / 1000);
      lastTimestamp = timestamp;

      const scene = sceneRef.current;
      const effects = effectsRef.current;

      if (scene) {
        if (isPlayingRef.current && !isGameOverRef.current) {
          updateSubmarine(scene, physics, input, dt);
          processCollisions(scene, effects, {
            onBottleCollected: (points) => {
              playCollectSound();
              onBottleCollectedRef.current(points);
            },
            onMineHit: () => {
              playExplosionSound();
              onMineHitRef.current();
            },
          });
        }

        // Smooth floating/propeller/bubble animations run gently across screens
        updateSubmarineAnimation(scene, physics, effects, dt);
        updateGameEffects(effects, dt);
        renderOceanScene(ctx, scene, effects);
      }

      rafId = window.requestAnimationFrame(gameLoop);
    };

    if (isGameOver) {
      resetInput(input);
      physics.vx = 0;
      physics.vy = 0;
      if (!sceneRef.current) {
        resizeAndRebuildScene(false);
      }
      lastTimestamp = null;
      rafId = window.requestAnimationFrame(gameLoop);
    } else if (isPlaying) {
      effectsRef.current = createInitialEffectsState();
      resizeAndRebuildScene(false);
      window.focus();
      canvas.focus({ preventScroll: true });
      lastTimestamp = null;
      rafId = window.requestAnimationFrame(gameLoop);
    } else {
      effectsRef.current = createInitialEffectsState();
      resetInput(input);
      physics.vx = 0;
      physics.vy = 0;
      resizeAndRebuildScene(false);
      lastTimestamp = null;
      rafId = window.requestAnimationFrame(gameLoop);
    }

    const observer = new ResizeObserver(() =>
      resizeAndRebuildScene(isPlayingRef.current || isGameOverRef.current),
    );
    observer.observe(container);
    const handleWindowResize = () =>
      resizeAndRebuildScene(isPlayingRef.current || isGameOverRef.current);

    window.addEventListener('resize', handleWindowResize);
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp, { passive: false });
    window.addEventListener('blur', handleReleaseAllKeys);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      observer.disconnect();
      window.removeEventListener('resize', handleWindowResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleReleaseAllKeys);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isPlaying, isGameOver, resetKey]);

  return (
    <div ref={containerRef} className="absolute inset-0 h-full w-full overflow-hidden">
      <canvas
        ref={canvasRef}
        tabIndex={-1}
        className="block h-full w-full outline-none"
        aria-label="Ocean Cleanup underwater game scene showing a yellow submarine, floating plastic bottles, sea mines, fish, coral reefs, and sea plants"
      />
    </div>
  );
}
