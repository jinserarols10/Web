import { ArrowRight, Play, Shield } from 'lucide-react';
import { getBeltForXp, HERO_ART } from '../data/gameData';
import type { PlayerProgress } from '../types/game';
import { EmberCanvas } from './EmberCanvas';
import { HankoSeal } from './HankoSeal';
import { SafeImage } from './SafeImage';

interface StartScreenProps {
  savedPlayer: PlayerProgress | null;
  onStartGame: () => void;
  onNewCharacter: () => void;
  onAboutDojo: () => void;
}

export function StartScreen({
  savedPlayer,
  onStartGame,
  onNewCharacter,
  onAboutDojo,
}: StartScreenProps) {
  const savedRank = savedPlayer ? getBeltForXp(savedPlayer.xp) : null;

  return (
    <section className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#08080A]">
      {/* Full-bleed Anime BJJ Warrior Key Art */}
      <div className="absolute inset-0">
        <SafeImage
          src={HERO_ART}
          alt="Luchador de Brazilian Jiu-Jitsu estilo anime frente a un sol rojo japonés"
          loading="eager"
          fallbackKanji="柔術"
          fallbackTitle="DOJO WARS"
          className="h-full w-full object-cover object-[72%_center] sm:object-[76%_center]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#08080A] via-[#08080A]/82 to-[#08080A]/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#08080A] via-transparent to-[#08080A]/60"
        />
      </div>

      {/* Subtle Rising Embers */}
      <EmberCanvas density={26} />

      {/* Vertical Japanese Calligraphy on right desktop border */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden xl:flex absolute right-8 top-1/2 -translate-y-1/2 flex-col items-center gap-4"
      >
        <span className="writing-vertical font-[var(--font-jp)] text-sm tracking-[0.45em] text-[#F2EFE9]/80">
          道場大戦・柔術の道
        </span>
        <HankoSeal kanji="武" size="sm" />
      </div>

      {/* Minimal Top Title Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 lg:px-8">
        <div className="flex items-center gap-3">
          <HankoSeal kanji="道" size="sm" />
          <span className="font-mono text-xs tracking-widest text-[#C9C5BE]">
            BRAZILIAN JIU-JITSU INTERACTIVE EDITION
          </span>
        </div>
        <span className="hidden sm:inline font-[var(--font-jp)] text-sm tracking-widest text-[#F2EFE9]/80">
          真剣道場
        </span>
      </div>

      {/* Center Fighting-Game Cover Block */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-6 py-12 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-bold tracking-[0.22em] text-[#FF2A3C] uppercase">
            THE JIU-JITSU GAME · ARCADE &amp; RPG DOJO
          </p>

          <h1 className="mt-3 font-display text-[clamp(4rem,9vw,7.5rem)] font-extrabold leading-[0.88] tracking-tight text-[#F2EFE9] [text-wrap:balance]">
            DOJO <span className="text-[#DC2626]">WARS</span>
          </h1>

          <p className="mt-3 font-display text-2xl font-bold tracking-[0.14em] text-[#F2EFE9]/95 sm:text-3xl">
            THE ART OF GRAPPLING.
          </p>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#C9C5BE] sm:text-lg">
            Crea tu luchador de Jiu-Jitsu, entrena técnicas reales en el tatami, enfréntate a la
            IA en el Grappling Challenge, acumula XP y conquista desde el cinturón blanco hasta el
            cinturón negro.
          </p>

          {/* Primary Action Buttons */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartGame}
              className="hover-glitch cut-corner inline-flex items-center gap-3 bg-[#DC2626] px-8 py-4 font-display text-2xl font-extrabold tracking-wider text-[#F2EFE9] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FF2A3C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2EFE9] cursor-pointer"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              <span>START GAME</span>
            </button>

            <button
              type="button"
              onClick={onAboutDojo}
              className="cut-corner inline-flex items-center gap-2.5 border border-white/25 bg-[#111116]/85 px-7 py-4 font-display text-2xl font-bold tracking-wider text-[#F2EFE9] whitespace-nowrap shrink-0 transition-colors hover:border-[#DC2626] hover:bg-[#191215] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] cursor-pointer"
            >
              <Shield className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
              <span>ABOUT THE DOJO</span>
            </button>
          </div>

          {/* Saved Game Resume Info */}
          {savedPlayer && savedRank && (
            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-white/[0.1] pt-5 text-xs text-[#C9C5BE]">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-6 border border-white/25"
                  style={{ backgroundColor: savedRank.belt.beltHex }}
                />
                <span>
                  Partida guardada: <strong className="text-[#F2EFE9]">{savedPlayer.playerName}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>{savedRank.belt.name}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[#FF2A3C] tabular-nums">
                  {savedPlayer.xp.toLocaleString('es-ES')} XP
                </span>
              </div>
              <button
                type="button"
                onClick={onNewCharacter}
                className="inline-flex items-center gap-1 font-semibold text-[#F2EFE9] underline decoration-[#DC2626] underline-offset-4 hover:text-[#FF2A3C] cursor-pointer"
              >
                <span>Crear nuevo personaje</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Arcade Feature Strip */}
      <div className="relative z-10 border-t border-white/[0.08] bg-[#0B0B0F]/90">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-white/[0.08] sm:divide-y-0 lg:grid-cols-4">
          <div className="px-6 py-4">
            <div className="font-display text-xl font-bold text-[#F2EFE9]">4 LUCHADORES ANIME</div>
            <div className="text-xs text-[#9D9992]">Kimono blanco o negro y stats RPG</div>
          </div>
          <div className="px-6 py-4">
            <div className="font-display text-xl font-bold text-[#F2EFE9]">GRAPPLING CHALLENGE</div>
            <div className="text-xs text-[#9D9992]">Combate real contra IA en el tatami</div>
          </div>
          <div className="px-6 py-4">
            <div className="font-display text-xl font-bold text-[#F2EFE9]">4 DRILLS DE ENTRENO</div>
            <div className="text-xs text-[#9D9992]">Gana XP, sube atributos y técnicas</div>
          </div>
          <div className="px-6 py-4">
            <div className="font-display text-xl font-bold text-[#F2EFE9]">WHITE A BLACK BELT</div>
            <div className="text-xs text-[#9D9992]">Progresión guardada en tu navegador</div>
          </div>
        </div>
      </div>
    </section>
  );
}
