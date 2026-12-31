import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Play } from 'lucide-react';
import { BottleIcon, SeaMineIcon, SubmarineIcon } from './EntityIcons';

interface StartScreenProps {
  onStart: () => void;
}

/**
 * Clean, welcoming start screen overlaid over the live animated underwater scene.
 * Presents OCEAN CLEANUP, tagline, Collect/Avoid visual legend, arrow-key
 * movement instructions, and a prominent Start Game button.
 */
export function StartScreen({ onStart }: StartScreenProps) {
  return (
    <div className="animate-screen-fade relative z-10 flex h-full w-full items-center justify-center bg-sky-950/24 px-4 py-6 sm:px-6">
      <div className="title-panel-surface animate-panel-pop flex w-full max-w-md flex-col items-center rounded-3xl px-6 py-7 text-center sm:px-8 sm:py-8">
        <div className="mb-2.5 flex items-center justify-center">
          <SubmarineIcon className="h-11 w-18 drop-shadow-[0_6px_10px_rgba(6,40,68,0.45)] sm:h-12 sm:w-20" />
        </div>

        <h1 className="font-display title-text-shadow text-[clamp(2rem,4.6vw,2.95rem)] leading-[1.06] font-bold tracking-wide text-amber-300 text-balance">
          OCEAN CLEANUP
        </h1>

        <p className="mt-2.5 max-w-xs text-[15px] leading-snug font-semibold text-sky-50/95 sm:text-base">
          Save the ocean, one bottle at a time!
        </p>

        {/* Visual Collect / Avoid legend */}
        <div className="mt-5 flex w-full items-center justify-center gap-6 border-y border-sky-200/20 py-3.5 text-sm font-bold text-white sm:gap-8">
          <div className="flex items-center gap-2.5">
            <BottleIcon className="h-7 w-5 shrink-0" />
            <div className="text-left leading-tight">
              <div className="text-sky-50">Bottles</div>
              <div className="text-xs font-semibold text-emerald-300">Collect +10</div>
            </div>
          </div>

          <span className="h-8 w-px bg-sky-200/25" aria-hidden="true" />

          <div className="flex items-center gap-2.5">
            <SeaMineIcon className="h-7 w-7 shrink-0" />
            <div className="text-left leading-tight">
              <div className="text-sky-50">Sea Mines</div>
              <div className="text-xs font-semibold text-rose-300">Avoid</div>
            </div>
          </div>
        </div>

        {/* Arrow-key controls cluster */}
        <div className="mt-4 flex items-center justify-center gap-3.5 text-sky-100">
          <div className="flex flex-col items-center gap-1" aria-hidden="true">
            <span className="keycap h-7 w-7 rounded-md">
              <ArrowUp className="h-3.5 w-3.5" />
            </span>
            <div className="flex items-center gap-1">
              <span className="keycap h-7 w-7 rounded-md">
                <ArrowLeft className="h-3.5 w-3.5" />
              </span>
              <span className="keycap h-7 w-7 rounded-md">
                <ArrowDown className="h-3.5 w-3.5" />
              </span>
              <span className="keycap h-7 w-7 rounded-md">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
          <span className="text-left text-xs leading-snug font-bold text-sky-100/95 sm:text-[13px]">
            Use arrow keys
            <br />
            to move submarine
          </span>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="btn-ocean-start font-display mt-6 inline-flex min-h-[52px] w-full max-w-[240px] cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-8 py-3 text-xl font-bold tracking-wide whitespace-nowrap focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Play className="h-5 w-5 fill-current" aria-hidden="true" />
          Start Game
        </button>
      </div>
    </div>
  );
}
