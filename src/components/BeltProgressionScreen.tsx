import { Award, Check, Dumbbell, Lock, Swords } from 'lucide-react';
import { ACHIEVEMENTS, BELT_LADDER, getBeltForXp, RIVALS } from '../data/gameData';
import type { GameScreen, PlayerProgress } from '../types/game';
import { CornerBrackets, HankoSeal } from './HankoSeal';

interface BeltProgressionScreenProps {
  player: PlayerProgress;
  onNavigate: (screen: GameScreen) => void;
}

export function BeltProgressionScreen({ player, onNavigate }: BeltProgressionScreenProps) {
  const rank = getBeltForXp(player.xp);
  const completedDrills = Object.values(player.completedDrills).filter((v) => v > 0).length;

  const MISSIONS = [
    {
      label: 'Gana tu primer combate en el tatami',
      done: player.wins >= 1,
      progress: `${Math.min(1, player.wins)}/1`,
    },
    {
      label: 'Finaliza a un rival por sumisión (Tap-Out)',
      done: player.submissions >= 1,
      progress: `${Math.min(1, player.submissions)}/1`,
    },
    {
      label: 'Completa los 4 retos de Training Mode',
      done: completedDrills >= 4,
      progress: `${completedDrills}/4`,
    },
    {
      label: 'Derrota a los 4 rivales de Fight Mode',
      done: player.defeatedRivals.length >= RIVALS.length,
      progress: `${player.defeatedRivals.length}/${RIVALS.length}`,
    },
    {
      label: 'Reserva una clase de prueba en el Dojo real',
      done: player.trialBooked,
      progress: player.trialBooked ? '1/1' : '0/1',
    },
  ];

  const missionsDone = MISSIONS.filter((m) => m.done).length;

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[#9D9992]">
            <span className="font-bold text-[#FF2A3C]">BELT PROGRESSION</span>
            <span aria-hidden="true">·</span>
            <span>BJJ RANKING SYSTEM</span>
          </div>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#F2EFE9] sm:text-5xl">
            SUBE DE NIVEL: WHITE A BLACK BELT
          </h1>
        </div>
        <HankoSeal kanji={rank.belt.kanji} size="md" />
      </div>

      {/* Live Active Belt Banner */}
      <div className="relative mt-7 border border-[#DC2626]/60 bg-[#130E12] p-6 sm:p-8">
        <CornerBrackets active />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9D9992]">
              <span className="font-bold text-[#FF2A3C]">RANGO ACTUAL · LVL {rank.level}</span>
              <span aria-hidden="true">·</span>
              <span>{rank.belt.spanishName}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{rank.stripes} / 4 Grados</span>
            </div>

            <h2 className="mt-2 font-display text-4xl font-extrabold text-[#F2EFE9] sm:text-5xl">
              {rank.belt.name}
            </h2>

            <p className="mt-2 text-sm text-[#C9C5BE]">{rank.belt.perk}</p>

            {/* Realistic Woven Active Belt */}
            <div
              aria-label={`${rank.belt.name} con ${rank.stripes} grados`}
              className="relative mt-5 flex h-12 w-full items-center overflow-hidden border border-white/25"
              style={{ backgroundColor: rank.belt.beltHex }}
            >
              <span
                className="pl-4 font-display text-sm font-extrabold tracking-widest uppercase opacity-80"
                style={{ color: rank.belt.textHex }}
              >
                DOJO WARS · {player.playerName}
              </span>
              <div
                className="ml-auto flex h-full w-32 items-center gap-2.5 px-3"
                style={{ backgroundColor: rank.belt.barHex }}
              >
                {[1, 2, 3, 4].map((slot) => (
                  <span
                    key={slot}
                    aria-hidden="true"
                    className={`h-full w-2.5 ${
                      slot <= rank.stripes ? 'bg-[#F2EFE9]' : 'bg-white/15'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* XP Progress Readout + Quick Farm XP Actions */}
          <div className="border-t border-white/[0.08] pt-5 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
            <div className="flex items-baseline justify-between font-mono text-xs tabular-nums">
              <span className="text-[#9D9992]">EXPERIENCIA ACUMULADA</span>
              <span className="text-lg font-bold text-[#F2EFE9]">
                {player.xp.toLocaleString('es-ES')} XP
              </span>
            </div>

            <div className="mt-3 h-3 w-full bg-white/[0.1]">
              <div
                className="h-full bg-gradient-to-r from-[#8B1116] via-[#DC2626] to-[#FF2A3C] transition-all duration-300"
                style={{ width: `${Math.max(5, rank.progressPercent)}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between font-mono text-xs text-[#9D9992] tabular-nums">
              <span>Progreso: {rank.progressPercent}%</span>
              <span>
                {rank.nextBelt
                  ? `Faltan ${rank.xpToNext.toLocaleString('es-ES')} XP para ${rank.nextBelt.name}`
                  : '¡Has alcanzado el máximo cinturón!'}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('MINI_GAMES')}
                className="cut-corner-sm inline-flex items-center gap-2 bg-[#DC2626] px-4 py-2.5 text-xs font-bold text-[#F2EFE9] hover:bg-[#FF2A3C] cursor-pointer"
              >
                <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GANAR XP EN COMBATE</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('TRAINING_MODE')}
                className="inline-flex items-center gap-2 border border-white/20 bg-[#121218] px-4 py-2.5 text-xs font-bold text-[#F2EFE9] hover:border-[#DC2626] cursor-pointer"
              >
                <Dumbbell className="h-3.5 w-3.5 text-[#DC2626]" aria-hidden="true" />
                <span>IR A TRAINING MODE</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Belt Ladder Visual */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {BELT_LADDER.map((belt) => {
          const unlocked = player.xp >= belt.xpRequired;
          const isCurrent = belt.id === rank.belt.id;
          return (
            <div
              key={belt.id}
              className={`border p-4 transition-colors ${
                isCurrent
                  ? 'border-[#DC2626] bg-[#181115]'
                  : unlocked
                    ? 'border-white/20 bg-[#111116]'
                    : 'border-white/[0.07] bg-[#0B0B0F] opacity-65'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-bold text-[#FF2A3C]">RANK {belt.level}</span>
                {unlocked ? (
                  <Check className="h-4 w-4 text-[#FF2A3C]" aria-label="Desbloqueado" />
                ) : (
                  <Lock className="h-3.5 w-3.5 text-[#9D9992]" aria-label="Bloqueado" />
                )}
              </div>

              <div
                aria-hidden="true"
                className="mt-3 flex h-4 w-full overflow-hidden border border-white/20"
                style={{ backgroundColor: belt.beltHex }}
              >
                <div className="ml-auto h-full w-7" style={{ backgroundColor: belt.barHex }} />
              </div>

              <div className="mt-3 font-display text-2xl font-extrabold text-[#F2EFE9]">
                {belt.name}
              </div>
              <div className="font-mono text-xs text-[#9D9992] tabular-nums">
                {belt.xpRequired.toLocaleString('es-ES')} XP requeridos
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#A8A49D]">{belt.perk}</p>
            </div>
          );
        })}
      </div>

      {/* Achievements & Completed Missions Split */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Unlocked Achievements */}
        <div className="border border-white/[0.1] bg-[#101015] p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div>
              <h3 className="font-display text-2xl font-extrabold text-[#F2EFE9]">
                LOGROS DESBLOQUEADOS
              </h3>
              <p className="text-xs text-[#9D9992]">
                {player.unlockedAchievements.length} de {ACHIEVEMENTS.length} logros conseguidos
              </p>
            </div>
            <Award className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = player.unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`border p-3.5 ${
                    unlocked
                      ? 'border-[#DC2626]/55 bg-[#171115]'
                      : 'border-white/[0.07] bg-[#0B0B0F] opacity-65'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10px] font-bold text-[#FF2A3C]">
                        {unlocked ? 'DESBLOQUEADO' : 'BLOQUEADO'} · +{ach.xpBonus} XP
                      </div>
                      <div className="mt-0.5 font-display text-lg font-bold text-[#F2EFE9]">
                        {ach.title}
                      </div>
                    </div>
                    <HankoSeal kanji={ach.kanji} size="sm" />
                  </div>
                  <p className="mt-1.5 text-xs text-[#A8A49D]">{ach.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Completed Missions */}
        <div className="border border-white/[0.1] bg-[#101015] p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div>
              <h3 className="font-display text-2xl font-extrabold text-[#F2EFE9]">
                MISIONES COMPLETADAS
              </h3>
              <p className="text-xs text-[#9D9992] tabular-nums">
                {missionsDone} / {MISSIONS.length} objetivos del dojo
              </p>
            </div>
            <span className="font-[var(--font-jp)] text-xl font-bold text-[#DC2626]">任務</span>
          </div>

          <ul className="mt-5 space-y-3">
            {MISSIONS.map((m) => (
              <li
                key={m.label}
                className={`flex items-center justify-between gap-3 border p-3.5 text-xs ${
                  m.done
                    ? 'border-[#DC2626]/50 bg-[#171114] text-[#F2EFE9]'
                    : 'border-white/[0.08] bg-[#0C0C10] text-[#C9C5BE]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`flex h-5 w-5 shrink-0 items-center justify-center border ${
                      m.done
                        ? 'border-[#DC2626] bg-[#DC2626] text-[#F2EFE9]'
                        : 'border-white/20 text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-medium">{m.label}</span>
                </div>
                <span className="font-mono font-bold text-[#FF2A3C] tabular-nums shrink-0">
                  {m.progress}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
