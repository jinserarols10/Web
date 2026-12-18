import {
  Award,
  Building2,
  Dumbbell,
  Gamepad2,
  Swords,
  User,
} from 'lucide-react';
import { ACHIEVEMENTS, CHARACTERS, getBeltForXp, RIVALS } from '../data/gameData';
import type { GameScreen, PlayerProgress } from '../types/game';
import { CornerBrackets, HankoSeal } from './HankoSeal';
import { SafeImage } from './SafeImage';

interface MainHubScreenProps {
  player: PlayerProgress;
  onNavigate: (screen: GameScreen) => void;
}

export function MainHubScreen({ player, onNavigate }: MainHubScreenProps) {
  const char = CHARACTERS.find((c) => c.id === player.characterId) ?? CHARACTERS[0];
  const rank = getBeltForXp(player.xp);
  const completedDrillCount = Object.values(player.completedDrills).filter((v) => v > 0).length;

  const MENU_MODES: {
    screen: GameScreen;
    title: string;
    kanji: string;
    subtitle: string;
    meta: string;
    icon: typeof Swords;
    featured?: boolean;
  }[] = [
    {
      screen: 'MINI_GAMES',
      title: 'MINI GAMES',
      kanji: '挑戦',
      subtitle: 'Grappling Challenge — Minijuego arcade de combate táctico en el tatami.',
      meta: 'GUARD · ESCAPE · SWEEP · SUBMISSION',
      icon: Gamepad2,
      featured: true,
    },
    {
      screen: 'FIGHT_MODE',
      title: 'FIGHT MODE',
      kanji: '試合',
      subtitle: 'Torneo Dojo Wars contra 4 rivales con IA progresiva hasta el Sensei.',
      meta: `${player.defeatedRivals.length} / ${RIVALS.length} Rivales vencidos`,
      icon: Swords,
      featured: true,
    },
    {
      screen: 'TRAINING_MODE',
      title: 'TRAINING MODE',
      kanji: '修行',
      subtitle: '4 retos interactivos: Technique, Defense, Submission y Grappling Practice.',
      meta: `${completedDrillCount} / 4 Drills superados`,
      icon: Dumbbell,
    },
    {
      screen: 'BELT_PROGRESSION',
      title: 'BELT PROGRESSION',
      kanji: '昇段',
      subtitle: 'Sistema real de cinturones BJJ (White a Black), XP, logros y misiones.',
      meta: `${rank.belt.name} · ${rank.progressPercent}%`,
      icon: Award,
    },
    {
      screen: 'CHARACTER_PROFILE',
      title: 'CHARACTER PROFILE',
      kanji: '選手',
      subtitle: 'Ficha RPG completa: stats, historial de victorias, técnicas y logros.',
      meta: `${player.wins}V – ${player.losses}D · ${player.learnedTechniques.length} Técnicas`,
      icon: User,
    },
    {
      screen: 'DOJO',
      title: 'DOJO',
      kanji: '道場',
      subtitle: 'Conoce la academia real, profesores, horarios, clases y reserva prueba.',
      meta: player.trialBooked ? 'Clase de prueba reservada' : 'Reserva tu clase gratis',
      icon: Building2,
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Lobby Fighter Showcase */}
        <aside className="relative flex flex-col justify-between border border-white/[0.1] bg-[#101015] lg:col-span-4">
          <CornerBrackets active />

          <div className="relative h-72 overflow-hidden bg-[#08080A] sm:h-80">
            <SafeImage
              src={char.image}
              alt={player.playerName}
              fallbackKanji={char.kanji}
              className="h-full w-full object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#101015] via-transparent to-[#08080A]/30"
            />

            <div className="absolute top-4 left-4">
              <HankoSeal kanji={char.kanji} size="sm" className="bg-[#08080A]/90" />
            </div>

            <div className="absolute inset-x-5 bottom-4">
              <div className="font-mono text-xs font-bold text-[#FF2A3C]">
                {player.giColor === 'black' ? 'BLACK GI' : 'WHITE GI'} · LVL {rank.level}
              </div>
              <h1 className="font-display text-4xl font-extrabold leading-none text-[#F2EFE9]">
                {player.playerName}
              </h1>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {/* Belt Bar */}
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#F2EFE9]">{rank.belt.name}</span>
              <span className="font-mono text-[#9D9992] tabular-nums">
                {rank.stripes} / 4 Grados
              </span>
            </div>
            <div
              aria-label={`${rank.belt.name} con ${rank.stripes} grados`}
              className="mt-2 flex h-7 w-full items-center overflow-hidden border border-white/20"
              style={{ backgroundColor: rank.belt.beltHex }}
            >
              <div
                className="ml-auto flex h-full w-20 items-center gap-1.5 px-2"
                style={{ backgroundColor: rank.belt.barHex }}
              >
                {[1, 2, 3, 4].map((slot) => (
                  <span
                    key={slot}
                    aria-hidden="true"
                    className={`h-full w-1.5 ${
                      slot <= rank.stripes ? 'bg-[#F2EFE9]' : 'bg-white/15'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* XP Bar */}
            <div className="mt-4">
              <div className="flex justify-between font-mono text-xs tabular-nums">
                <span className="font-bold text-[#F2EFE9]">
                  {player.xp.toLocaleString('es-ES')} XP
                </span>
                <span className="text-[#9D9992]">
                  {rank.nextBelt
                    ? `Faltan ${rank.xpToNext.toLocaleString('es-ES')} XP`
                    : 'RANGO MÁXIMO'}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full bg-white/[0.08]">
                <div
                  className="h-full bg-gradient-to-r from-[#8B1116] to-[#FF2A3C] transition-all duration-300"
                  style={{ width: `${Math.max(5, rank.progressPercent)}%` }}
                />
              </div>
            </div>

            {/* Quick Record */}
            <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-white/[0.08] pt-4 text-center">
              <div>
                <dt className="text-[11px] text-[#9D9992]">Victorias</dt>
                <dd className="font-mono text-lg font-bold text-[#F2EFE9] tabular-nums">
                  {player.wins}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#9D9992]">Sumisiones</dt>
                <dd className="font-mono text-lg font-bold text-[#FF2A3C] tabular-nums">
                  {player.submissions}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#9D9992]">Logros</dt>
                <dd className="font-mono text-lg font-bold text-[#F2EFE9] tabular-nums">
                  {player.unlockedAchievements.length}/{ACHIEVEMENTS.length}
                </dd>
              </div>
            </dl>
          </div>
        </aside>

        {/* Right Arcade Main Hub Mode Grid */}
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div>
              <div className="font-mono text-xs font-bold tracking-widest text-[#FF2A3C]">
                MAIN HUB · SELECT MODE
              </div>
              <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#F2EFE9] sm:text-4xl">
                ELIGE TU PRÓXIMO DESAFÍO
              </h2>
            </div>
            <span className="font-[var(--font-jp)] text-lg text-[#9D9992]">道場ロビー</span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {MENU_MODES.map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.screen}
                  type="button"
                  onClick={() => onNavigate(mode.screen)}
                  className={`group relative flex flex-col justify-between border p-5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#DC2626] cursor-pointer ${
                    mode.featured
                      ? 'border-[#DC2626]/60 bg-[#151014] hover:border-[#FF2A3C] hover:bg-[#1C1216]'
                      : 'border-white/[0.1] bg-[#101015] hover:border-[#DC2626]/70 hover:bg-[#15151C]'
                  }`}
                >
                  <CornerBrackets active={Boolean(mode.featured)} />

                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-10 w-10 items-center justify-center border border-white/15 bg-[#0A0A0E] text-[#FF2A3C] transition-colors group-hover:border-[#DC2626] group-hover:bg-[#DC2626] group-hover:text-[#F2EFE9]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h3 className="font-display text-2xl font-extrabold tracking-wide text-[#F2EFE9] group-hover:text-[#FF2A3C] transition-colors">
                          {mode.title}
                        </h3>
                      </div>
                      <span
                        aria-hidden="true"
                        className="font-[var(--font-jp)] text-xl font-bold text-[#DC2626]/75"
                      >
                        {mode.kanji}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#C9C5BE]">
                      {mode.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs">
                    <span className="font-mono text-[#9D9992]">{mode.meta}</span>
                    <span className="font-mono font-bold text-[#F2EFE9] group-hover:text-[#FF2A3C]">
                      ENTER →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
