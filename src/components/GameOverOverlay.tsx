import { ArrowLeft, RotateCcw } from 'lucide-react';
import { BottleIcon } from './EntityIcons';

interface GameOverOverlayProps {
  score: number;
  bottlesCollected: number;
  onPlayAgain: () => void;
  onReturnToMenu: () => void;
}

function getEncouragingMessage(score: number): string {
  if (score >= 100) return 'Amazing cleanup! The reef is sparkling thanks to you.';
  if (score >= 40) return 'Great dive! Every bottle you cleared helps marine life thrive.';
  if (score > 0) return 'Good start! Dodge those mines and clean up even more next dive.';
  return 'Keep swimming! Watch out for sea mines and try another dive.';
}

/**
 * Clean Game Over summary matching the Start Screen visual language.
 * Lets the player restart immediately without reloading the page.
 */
export function GameOverOverlay({
  score,
  bottlesCollected,
  onPlayAgain,
  onReturnToMenu,
}: GameOverOverlayProps) {
  return (
    <div className="animate-screen-fade absolute inset-0 z-20 flex h-full w-full items-center justify-center bg-sky-950/48 px-4 py-6 sm:px-6">
      <div className="title-panel-surface animate-panel-pop flex w-full max-w-sm flex-col items-center rounded-3xl px-7 py-8 text-center sm:px-8">
        <h2 className="font-display title-text-shadow text-[clamp(2rem,4.5vw,2.65rem)] leading-tight font-bold tracking-wide text-amber-300">
          GAME OVER
        </h2>

        <p className="mt-2.5 max-w-[280px] text-sm leading-relaxed font-semibold text-sky-50/95">
          {getEncouragingMessage(score)}
        </p>

        <div className="my-6 flex w-full items-center justify-center gap-7 border-y border-sky-200/20 py-4 text-white">
          <div className="flex flex-col items-center">
            <span className="text-xs font-bold text-sky-200">Final Score</span>
            <span className="font-display text-3xl font-bold text-white tabular-nums">
              {score}
            </span>
          </div>

          <span className="h-9 w-px bg-sky-200/25" aria-hidden="true" />

          <div className="flex flex-col items-center">
            <span className="flex items-center gap-1 text-xs font-bold text-sky-200">
              <BottleIcon className="h-4 w-3" />
              Collected
            </span>
            <span className="font-display text-3xl font-bold text-emerald-300 tabular-nums">
              {bottlesCollected}
            </span>
          </div>
        </div>

        <div className="flex w-full flex-col items-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="btn-ocean-start font-display inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-7 py-2.5 text-lg font-bold tracking-wide whitespace-nowrap focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            Restart Game
          </button>

          <button
            type="button"
            onClick={onReturnToMenu}
            className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-200/30 bg-sky-900/35 px-5 py-2 text-sm font-bold text-sky-50 transition-colors hover:bg-sky-900/60 whitespace-nowrap focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  );
}
