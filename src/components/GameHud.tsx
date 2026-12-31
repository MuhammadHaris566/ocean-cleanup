import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Heart,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BottleIcon } from './EntityIcons';

interface GameHudProps {
  score: number;
  lives: number;
  maxLives: number;
  bottlesVisible: number;
  isMuted: boolean;
  showControlsHint?: boolean;
  onToggleMute: () => void;
  onReturnToMenu: () => void;
}

/**
 * Unobtrusive gameplay HUD keeping Score, Lives, Collected count, Mute,
 * and Menu along the top sky strip, plus a compact arrow-key hint tucked
 * gently along the bottom sand margin so play space stays clear.
 */
export function GameHud({
  score,
  lives,
  maxLives,
  bottlesVisible,
  isMuted,
  showControlsHint = true,
  onToggleMute,
  onReturnToMenu,
}: GameHudProps) {
  return (
    <>
      <header className="animate-screen-fade pointer-events-none relative z-10 flex w-full items-center justify-between gap-2.5 px-3 pt-3 sm:gap-4 sm:px-6">
        <div className="hud-surface pointer-events-auto flex items-center gap-3 rounded-2xl px-3.5 py-2 text-white sm:gap-5 sm:px-5 sm:py-2.5">
          <span className="font-display hidden text-lg font-bold tracking-wide text-amber-300 whitespace-nowrap shrink-0 sm:inline">
            Ocean Cleanup
          </span>

          <span className="hidden h-5 w-px bg-sky-100/25 sm:inline-block" aria-hidden="true" />

          <div className="flex items-center gap-1.5 text-xs font-bold whitespace-nowrap shrink-0 sm:text-sm">
            <span className="text-sky-200">Score:</span>
            <span className="font-display text-base text-white tabular-nums sm:text-lg">
              {score}
            </span>
          </div>

          <span className="hidden h-5 w-px bg-sky-100/25 md:inline-block" aria-hidden="true" />

          <div className="hidden items-center gap-1.5 text-sm font-bold whitespace-nowrap shrink-0 md:flex">
            <BottleIcon className="h-5 w-4" />
            <span className="text-sky-200">Collected:</span>
            <span className="font-display text-lg text-white tabular-nums">{bottlesVisible}</span>
          </div>

          <span className="h-5 w-px bg-sky-100/25" aria-hidden="true" />

          <div
            className="flex items-center gap-1.5 text-xs font-bold whitespace-nowrap shrink-0 sm:text-sm"
            aria-label={`Lives: ${lives} of ${maxLives}`}
          >
            <span className="hidden text-sky-200 sm:inline">Lives:</span>
            <span className="flex items-center gap-1">
              {Array.from({ length: maxLives }, (_, idx) => (
                <Heart
                  key={idx}
                  className={`h-4.5 w-4.5 transition-transform duration-150 sm:h-5 sm:w-5 ${
                    idx < lives
                      ? 'scale-100 fill-rose-500 text-rose-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]'
                      : 'scale-90 fill-transparent text-sky-200/40'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
            aria-pressed={isMuted}
            className="hud-surface inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-2xl text-white transition-colors hover:bg-sky-900/75 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:min-h-[44px] sm:min-w-[44px]"
          >
            {isMuted ? (
              <VolumeX className="h-4.5 w-4.5 text-sky-200" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4.5 w-4.5 text-amber-300" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onReturnToMenu}
            className="hud-surface inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-sky-900/75 whitespace-nowrap shrink-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:min-h-[44px] sm:gap-2 sm:px-4 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Menu
          </button>
        </div>
      </header>

      {/* Compact bottom control hint anchored softly over the sand floor */}
      <div
        className="animate-screen-fade pointer-events-none fixed bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-sky-100/22 bg-sky-950/55 px-3.5 py-1.5 text-xs font-bold text-sky-50 backdrop-blur-sm whitespace-nowrap"
        aria-label="Use arrow keys to control the submarine"
      >
        <span className="flex items-center gap-0.5" aria-hidden="true">
          <span className="keycap h-5 w-5 rounded">
            <ArrowUp className="h-3 w-3" />
          </span>
          <span className="keycap h-5 w-5 rounded">
            <ArrowDown className="h-3 w-3" />
          </span>
          <span className="keycap h-5 w-5 rounded">
            <ArrowLeft className="h-3 w-3" />
          </span>
          <span className="keycap h-5 w-5 rounded">
            <ArrowRight className="h-3 w-3" />
          </span>
        </span>
        <span>Arrow keys control the submarine</span>
      </div>
    </>
  );
}
