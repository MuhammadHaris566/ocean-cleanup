/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { GameHud } from './components/GameHud';
import { GameOverOverlay } from './components/GameOverOverlay';
import { StartScreen } from './components/StartScreen';
import { setSoundMuted, unlockAudio } from './game/audio';
import type { GameScreen } from './game/types';

const INITIAL_LIVES = 3;

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [bottlesCollected, setBottlesCollected] = useState(0);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [isMuted, setIsMuted] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const startNewGame = useCallback(() => {
    unlockAudio();
    setScore(0);
    setBottlesCollected(0);
    setLives(INITIAL_LIVES);
    setResetKey((k) => k + 1);
    setScreen('PLAYING');
  }, []);

  const returnToMenu = useCallback(() => {
    setScore(0);
    setBottlesCollected(0);
    setLives(INITIAL_LIVES);
    setScreen('TITLE_MENU');
  }, []);

  const handleToggleMute = useCallback(() => {
    unlockAudio();
    setIsMuted((prev) => {
      const next = !prev;
      setSoundMuted(next);
      return next;
    });
  }, []);

  const handleBottleCollected = useCallback((points: number) => {
    setScore((prev) => prev + points);
    setBottlesCollected((prev) => prev + 1);
  }, []);

  const handleMineHit = useCallback(() => {
    setLives((prev) => Math.max(0, prev - 1));
  }, []);

  useEffect(() => {
    if (screen === 'PLAYING' && lives === 0) {
      setScreen('GAME_OVER');
    }
  }, [screen, lives]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-sky-800">
      <GameCanvas
        isPlaying={screen === 'PLAYING'}
        isGameOver={screen === 'GAME_OVER'}
        resetKey={resetKey}
        onBottleCollected={handleBottleCollected}
        onMineHit={handleMineHit}
      />

      {screen === 'TITLE_MENU' ? (
        <StartScreen onStart={startNewGame} />
      ) : (
        <>
          <GameHud
            score={score}
            lives={lives}
            maxLives={INITIAL_LIVES}
            bottlesVisible={bottlesCollected}
            isMuted={isMuted}
            showControlsHint={screen === 'PLAYING'}
            onToggleMute={handleToggleMute}
            onReturnToMenu={returnToMenu}
          />
          {screen === 'GAME_OVER' && (
            <GameOverOverlay
              score={score}
              bottlesCollected={bottlesCollected}
              onPlayAgain={startNewGame}
              onReturnToMenu={returnToMenu}
            />
          )}
        </>
      )}
    </main>
  );
}
