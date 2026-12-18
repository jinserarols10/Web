import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { CHARACTERS, getBeltForXp } from '../data/gameData';
import type { GameScreen, PlayerProgress } from '../types/game';
import { SafeImage } from './SafeImage';

interface GameTopHudProps {
  screen: GameScreen;
  player: PlayerProgress | null;
  muted: boolean;
  onToggleMute: () => void;
  onNavigate: (screen: GameScreen) => void;
}

export function GameTopHud({
  screen,
  player,
  muted,
  onToggleMute,
  onNavigate,
}: GameTopHudProps) {
  const character = player
    ? CHARACTERS.find((c) => c.id === player.characterId) ?? CHARACTERS[0]
    : null;
  const rank = player ? getBeltForXp(player.xp) : null;

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.1] bg-[#09090C]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => onNavigate(player ? 'MAIN_HUB' : 'START')}
          className="font-display text-2xl font-extrabold tracking-wide text-[#F2EFE9] whitespace-nowrap shrink-0 transition-colors hover:text-[#FF2A3C] focus-visible:outline-2 focus-visible:outline-[#DC2626] cursor-pointer"
        >
          DOJO WARS
        </button>

        {/* Zone 2: Live Player Status Bar (Name, Level, Belt, XP) */}
        {player && character && rank ? (
          <div className="hidden md:flex min-w-0 flex-1 items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => onNavigate('CHARACTER_PROFILE')}
              className="group flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#DC2626] cursor-pointer"
            >
              <div className="h-9 w-9 shrink-0 overflow-hidden border border-white/15 bg-[#121218]">
                <SafeImage
                  src={character.image}
                  alt={player.playerName}
                  fallbackKanji={character.kanji}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="truncate max-w-[130px] font-display text-base font-bold tracking-wide text-[#F2EFE9] group-hover:text-[#FF2A3C] transition-colors">
                    {player.playerName}
                  </span>
                  <span className="text-[#9D9992]" aria-hidden="true">·</span>
                  <span className="font-mono font-bold text-[#FF2A3C] tabular-nums whitespace-nowrap">
                    LVL {rank.level}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#9D9992]">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-6 border border-white/25"
                    style={{ backgroundColor: rank.belt.beltHex }}
                  />
                  <span className="whitespace-nowrap">{rank.belt.name}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#E5E1D9] tabular-nums whitespace-nowrap">
                    {player.xp.toLocaleString('es-ES')} XP
                  </span>
                </div>
              </div>
            </button>

            {/* Compact XP Progress Meter */}
            <div className="hidden lg:block w-44">
              <div className="flex justify-between font-mono text-[10px] text-[#9D9992] tabular-nums">
                <span>XP BAR</span>
                <span>{rank.progressPercent}%</span>
              </div>
              <div className="mt-1 h-1.5 w-full bg-white/[0.1]">
                <div
                  className="h-full bg-gradient-to-r from-[#991B1B] to-[#FF2A3C] transition-all duration-300"
                  style={{ width: `${Math.max(4, rank.progressPercent)}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="hidden md:block text-xs font-medium text-[#9D9992]">
            THE ART OF GRAPPLING · BRAZILIAN JIU-JITSU GAME
          </div>
        )}

        {/* Zone 3: Sound Toggle + Navigation Return Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido arcade' : 'Silenciar sonido arcade'}
            title={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="inline-flex h-10 w-10 items-center justify-center border border-white/15 bg-[#121218] text-[#E5E1D9] transition-colors hover:border-[#DC2626] hover:text-[#FF2A3C] focus-visible:outline-2 focus-visible:outline-[#DC2626] cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          {screen !== 'MAIN_HUB' && player ? (
            <button
              type="button"
              onClick={() => onNavigate('MAIN_HUB')}
              className="cut-corner-sm inline-flex items-center gap-1.5 bg-[#DC2626] px-4 py-2 text-xs font-bold text-[#F2EFE9] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FF2A3C] focus-visible:outline-2 focus-visible:outline-[#F2EFE9] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>MAIN HUB</span>
            </button>
          ) : screen !== 'START' && !player ? (
            <button
              type="button"
              onClick={() => onNavigate('START')}
              className="cut-corner-sm inline-flex items-center gap-1.5 bg-[#DC2626] px-4 py-2 text-xs font-bold text-[#F2EFE9] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FF2A3C] focus-visible:outline-2 focus-visible:outline-[#F2EFE9] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>START</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('START')}
              className="border border-white/15 px-3.5 py-2 text-xs font-semibold text-[#C9C5BE] whitespace-nowrap shrink-0 transition-colors hover:border-[#DC2626] hover:text-[#F2EFE9] cursor-pointer"
            >
              TITLE SCREEN
            </button>
          )}
        </div>
      </div>

      {/* Compact Mobile Player Strip */}
      {player && rank && (
        <div className="flex items-center justify-between border-t border-white/[0.06] bg-[#0D0D12] px-4 py-1.5 text-xs md:hidden">
          <div className="flex items-center gap-2 min-w-0">
            <span
              aria-hidden="true"
              className="h-2.5 w-5 shrink-0 border border-white/25"
              style={{ backgroundColor: rank.belt.beltHex }}
            />
            <span className="truncate font-display text-sm font-bold text-[#F2EFE9]">
              {player.playerName}
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums shrink-0">
            <span className="font-bold text-[#FF2A3C]">LVL {rank.level}</span>
            <span className="text-[#9D9992]" aria-hidden="true">·</span>
            <span className="text-[#F2EFE9]">{player.xp.toLocaleString('es-ES')} XP</span>
          </div>
        </div>
      )}
    </header>
  );
}
