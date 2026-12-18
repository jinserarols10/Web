import { useState } from 'react';
import { Award, Edit3, RotateCcw, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS, CHARACTERS, getBeltForXp } from '../data/gameData';
import type { PlayerProgress } from '../types/game';
import { CornerBrackets, HankoSeal, InkBrushDivider } from './HankoSeal';
import { SafeImage } from './SafeImage';

interface CharacterProfileScreenProps {
  player: PlayerProgress;
  onEditCharacter: () => void;
  onResetProgress: () => void;
}

const STAT_ROWS: { key: keyof PlayerProgress['statBonuses']; label: string }[] = [
  { key: 'strength', label: 'STRENGTH' },
  { key: 'technique', label: 'TECHNIQUE' },
  { key: 'defense', label: 'DEFENSE' },
  { key: 'agility', label: 'AGILITY' },
  { key: 'grappling', label: 'GRAPPLING' },
];

export function CharacterProfileScreen({
  player,
  onEditCharacter,
  onResetProgress,
}: CharacterProfileScreenProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const char = CHARACTERS.find((c) => c.id === player.characterId) ?? CHARACTERS[0];
  const rank = getBeltForXp(player.xp);
  const totalMatches = player.wins + player.losses;
  const winRate = totalMatches > 0 ? Math.round((player.wins / totalMatches) * 100) : 0;

  const unlockedList = ACHIEVEMENTS.filter((a) => player.unlockedAchievements.includes(a.id));

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[#9D9992]">
            <span className="font-bold text-[#FF2A3C]">CHARACTER PROFILE</span>
            <span aria-hidden="true">·</span>
            <span>RPG FIGHTER DOSSIER</span>
          </div>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#F2EFE9] sm:text-5xl">
            FICHA DEL LUCHADOR
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onEditCharacter}
            className="inline-flex items-center gap-2 border border-white/20 bg-[#121218] px-4 py-2.5 text-xs font-bold text-[#F2EFE9] whitespace-nowrap shrink-0 hover:border-[#DC2626] cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5 text-[#DC2626]" aria-hidden="true" />
            <span>EDITAR PERSONAJE</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 border border-white/15 px-4 py-2.5 text-xs font-semibold text-[#9D9992] whitespace-nowrap shrink-0 hover:border-[#FF2A3C] hover:text-[#FF2A3C] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>REINICIAR PARTIDA</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 border border-[#FF2A3C] bg-[#1A0D10] px-3 py-1.5 text-xs">
              <span className="text-[#F2EFE9]">¿Borrar progreso?</span>
              <button
                type="button"
                onClick={onResetProgress}
                className="bg-[#DC2626] px-2.5 py-1 font-bold text-[#F2EFE9] hover:bg-[#FF2A3C] cursor-pointer"
              >
                SÍ
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="border border-white/20 px-2.5 py-1 text-[#C9C5BE] hover:text-[#F2EFE9] cursor-pointer"
              >
                NO
              </button>
            </div>
          )}
        </div>
      </div>

      {/* RPG Sheet Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Avatar & Core Identity Card */}
        <div className="relative border border-white/[0.1] bg-[#101015] lg:col-span-4">
          <CornerBrackets active />
          <div className="relative h-80 overflow-hidden bg-[#08080A]">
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
              <HankoSeal kanji={char.kanji} size="md" className="bg-[#08080A]/90" />
            </div>
            <div className="absolute inset-x-5 bottom-4">
              <div className="font-mono text-xs font-bold text-[#FF2A3C]">
                {char.name} · {player.giColor === 'black' ? 'BLACK GI' : 'WHITE GI'}
              </div>
              <h2 className="font-display text-4xl font-extrabold text-[#F2EFE9]">
                {player.playerName}
              </h2>
            </div>
          </div>

          <div className="p-6">
            <div className="flex items-center justify-between text-xs text-[#C9C5BE]">
              <span className="font-bold text-[#F2EFE9]">{rank.belt.name}</span>
              <span className="font-mono text-[#FF2A3C] tabular-nums">LVL {rank.level}</span>
            </div>

            <div
              aria-hidden="true"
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
                    className={`h-full w-1.5 ${
                      slot <= rank.stripes ? 'bg-[#F2EFE9]' : 'bg-white/15'
                    }`}
                  />
                ))}
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-5">
              <div>
                <dt className="text-[11px] text-[#9D9992]">XP Total</dt>
                <dd className="font-mono text-xl font-bold text-[#FF2A3C] tabular-nums">
                  {player.xp.toLocaleString('es-ES')}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#9D9992]">Win Rate</dt>
                <dd className="font-mono text-xl font-bold text-[#F2EFE9] tabular-nums">
                  {winRate}%
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#9D9992]">Victorias / Derrotas</dt>
                <dd className="font-mono text-lg font-bold text-[#F2EFE9] tabular-nums">
                  {player.wins}V – {player.losses}D
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#9D9992]">Sumisiones / Mejor Racha</dt>
                <dd className="font-mono text-lg font-bold text-[#F2EFE9] tabular-nums">
                  {player.submissions} · x{player.bestStreak}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right: RPG Stats, Learned Techniques & Unlocked Achievements */}
        <div className="space-y-6 lg:col-span-8">
          {/* Combat Attributes */}
          <div className="border border-white/[0.1] bg-[#101015] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-extrabold text-[#F2EFE9]">
                ATRIBUTOS DE COMBATE
              </h3>
              <span className="font-mono text-xs text-[#9D9992]">Base + Bonus de Training</span>
            </div>

            <div className="mt-5 space-y-4">
              {STAT_ROWS.map(({ key, label }) => {
                const base = char.baseStats[key];
                const bonus = player.statBonuses[key];
                const total = Math.min(100, base + bonus);
                return (
                  <div key={key} className="grid grid-cols-12 items-center gap-3">
                    <span className="col-span-4 font-mono text-xs font-bold text-[#E5E1D9] sm:col-span-3">
                      {label}
                    </span>
                    <div className="col-span-5 h-2.5 bg-white/[0.08] sm:col-span-7">
                      <div
                        className="h-full bg-gradient-to-r from-[#8B1116] to-[#FF2A3C] transition-all duration-300"
                        style={{ width: `${total}%` }}
                      />
                    </div>
                    <span className="col-span-3 text-right font-mono text-xs font-bold tabular-nums sm:col-span-2">
                      <span className="text-[#F2EFE9]">{total}</span>
                      {bonus > 0 && <span className="ml-1 text-[#FF2A3C]">(+{bonus})</span>}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Learned Techniques */}
          <div className="border border-white/[0.1] bg-[#101015] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-extrabold text-[#F2EFE9]">
                TÉCNICAS APRENDIDAS ({player.learnedTechniques.length})
              </h3>
              <Sparkles className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
            </div>
            <InkBrushDivider className="my-4" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {player.learnedTechniques.map((tech, index) => (
                <div
                  key={tech}
                  className="flex items-center justify-between border border-white/[0.08] bg-[#0B0B0F] px-4 py-3 text-sm"
                >
                  <span className="font-semibold text-[#F2EFE9]">{tech}</span>
                  <span className="font-mono text-xs text-[#FF2A3C] tabular-nums">
                    0{index + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Unlocked Achievements */}
          <div className="border border-white/[0.1] bg-[#101015] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-extrabold text-[#F2EFE9]">
                LOGROS DESBLOQUEADOS ({unlockedList.length}/{ACHIEVEMENTS.length})
              </h3>
              <Award className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
            </div>

            {unlockedList.length === 0 ? (
              <p className="mt-4 text-sm text-[#9D9992]">
                Aún no has desbloqueado logros. Completa un entrenamiento o gana tu primer combate
                en el Grappling Challenge para conseguir tus primeros sellos.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {unlockedList.map((ach) => (
                  <div
                    key={ach.id}
                    className="flex items-center gap-3 border border-[#DC2626]/45 bg-[#161014] p-3.5"
                  >
                    <HankoSeal kanji={ach.kanji} size="sm" />
                    <div>
                      <div className="font-display text-lg font-bold text-[#F2EFE9]">
                        {ach.title}
                      </div>
                      <div className="text-xs text-[#A8A49D]">{ach.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
