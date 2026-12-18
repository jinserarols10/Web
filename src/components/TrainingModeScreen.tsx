import { useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, Dumbbell, RotateCcw, Shield, Target, Zap } from 'lucide-react';
import type { FighterStats, PlayerProgress } from '../types/game';
import { soundFx } from '../utils/soundFx';
import { CornerBrackets, HankoSeal } from './HankoSeal';

export interface TrainingCompletion {
  drillId: string;
  xpEarned: number;
  techniqueUnlocked: string;
  statDelta: Partial<FighterStats>;
}

interface TrainingModeScreenProps {
  player: PlayerProgress;
  onCompleteDrill: (result: TrainingCompletion) => void;
}

type DrillId = 'technique' | 'defense' | 'submission' | 'grappling';

const DRILLS: {
  id: DrillId;
  title: string;
  kanji: string;
  subtitle: string;
  xp: number;
  statRewardLabel: string;
  technique: string;
  statDelta: Partial<FighterStats>;
}[] = [
  {
    id: 'technique',
    title: 'Technique Training',
    kanji: '技',
    subtitle: 'Ejecuta la secuencia exacta de 4 pasos para encajar un Triángulo perfecto.',
    xp: 140,
    statRewardLabel: '+3 TECHNIQUE',
    technique: 'Triángulo desde Guardia',
    statDelta: { technique: 3 },
  },
  {
    id: 'defense',
    title: 'Defense Training',
    kanji: '守',
    subtitle: 'Neutraliza 4 ataques rivales eligiendo la defensa técnica correcta.',
    xp: 160,
    statRewardLabel: '+3 DEFENSE',
    technique: 'Escape de Puente y Cadera',
    statDelta: { defense: 3 },
  },
  {
    id: 'submission',
    title: 'Submission Training',
    kanji: '極',
    subtitle: 'Detén el medidor de tensión en la zona carmesí 3 veces para cerrar la Kimura.',
    xp: 180,
    statRewardLabel: '+3 STRENGTH · +2 GRAPPLING',
    technique: 'Kimura de Control',
    statDelta: { strength: 3, grappling: 2 },
  },
  {
    id: 'grappling',
    title: 'Grappling Practice',
    kanji: '組',
    subtitle: 'Resuelve 4 escenarios de combate posicional con máxima palanca.',
    xp: 150,
    statRewardLabel: '+3 GRAPPLING · +2 AGILITY',
    technique: 'Scissor Sweep (Raspado Tijera)',
    statDelta: { grappling: 3, agility: 2 },
  },
];

// Drill 1 Data: Exact 4-step BJJ sequence
const TECHNIQUE_STEPS = [
  { id: 'grip', label: '1. Controlar muñeca y romper postura' },
  { id: 'hip', label: '2. Elevar cadera y lanzar piernas sobre cuello' },
  { id: 'angle', label: '3. Cortar ángulo de 90° agarrando la espinilla' },
  { id: 'lock', label: '4. Cerrar candado y apretar rodillas' },
];

const SHUFFLED_TECHNIQUE_OPTIONS = [
  TECHNIQUE_STEPS[2],
  TECHNIQUE_STEPS[0],
  TECHNIQUE_STEPS[3],
  TECHNIQUE_STEPS[1],
];

// Drill 2 Data: Defense Counter scenarios
const DEFENSE_CHALLENGES = [
  {
    threat: 'El rival ataca Guillotina frontal mientras entras a las piernas.',
    options: ['Esconder barbilla, saltar al lado contrario y presionar hombro', 'Tirar hacia atrás exponiendo el cuello', 'Soltar ambos brazos y mirar al techo'],
    correctIndex: 0,
  },
  {
    threat: 'El rival intenta un Pase Toreando rápido sobre tus piernas.',
    options: ['Cruzar los tobillos sin moverte', 'Recuperar frames en cadera y recolocar guardia con ganchos', 'Empujar con los brazos totalmente extendidos'],
    correctIndex: 1,
  },
  {
    threat: 'Quedas atrapado en Montada Completa bajo presión pesada.',
    options: ['Estirar ambos brazos hacia arriba', 'Codos pegados a costillas, atrapar pie y ejecutar puente (Upa)', 'Dar la espalda completamente'],
    correctIndex: 1,
  },
  {
    threat: 'El rival intenta tomar tu espalda desde media guardia.',
    options: ['Ganar el underhook profundo y pegar la espalda al tatami', 'Dejar el cuello libre para girar rápido', 'Intentar levantarte de golpe sin base'],
    correctIndex: 0,
  },
];

// Drill 4 Data: Grappling positional scenarios
const GRAPPLING_SCENARIOS = [
  {
    prompt: 'Estás en Guardia Cerrada y tu rival se inclina demasiado hacia adelante.',
    options: ['Aplicar Scissor Sweep o raspado de cadera aprovechando su peso', 'Quedarte quieto esperando', 'Abrir la guardia sin ningún agarre'],
    correctIndex: 0,
  },
  {
    prompt: 'Pasaste la guardia y llegaste a Control Lateral (Cien Kilos). ¿Prioridad inmediata?',
    options: ['Lanzar una llave sin controlar la cadera', 'Asegurar crossface + control de cadera antes de avanzar a Montada', 'Retroceder a lucha en pie'],
    correctIndex: 1,
  },
  {
    prompt: 'Tienes Toma de Espalda con ambos ganchos colocados.',
    options: ['Asegurar cinturón de seguridad (Seatbelt) y atacar cuello', 'Soltar los ganchos para buscar derribo', 'Ponerte debajo voluntariamente'],
    correctIndex: 0,
  },
  {
    prompt: 'Combate en pie No-Gi: el rival adopta postura muy erguida.',
    options: ['Entrar con cambio de nivel limpio a Double Leg / Single Leg', 'Intentar agarrar una solapa inexistente', 'Saltar hacia atrás perdiendo base'],
    correctIndex: 0,
  },
];

export function TrainingModeScreen({ player, onCompleteDrill }: TrainingModeScreenProps) {
  const [activeDrill, setActiveDrill] = useState<DrillId | null>(null);
  const [rewardBanner, setRewardBanner] = useState<TrainingCompletion | null>(null);

  // Drill 1 state (Technique Sequence)
  const [techStepIndex, setTechStepIndex] = useState(0);
  const [techMistake, setTechMistake] = useState<string | null>(null);

  // Drill 2 & 4 state (Quiz / Reaction Counters)
  const [roundIndex, setRoundIndex] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Drill 3 state (Submission Timing Gauge)
  const [gaugePos, setGaugePos] = useState(15);
  const [subHits, setSubHits] = useState(0);
  const [subFeedback, setSubFeedback] = useState<string | null>(null);
  const gaugeDirRef = useRef(1);

  // Animate Submission Timing Bar when active
  useEffect(() => {
    if (activeDrill !== 'submission' || rewardBanner) return;

    const timer = window.setInterval(() => {
      setGaugePos((prev) => {
        const speed = 2.6 + subHits * 0.65;
        let next = prev + gaugeDirRef.current * speed;
        if (next >= 98) {
          next = 98;
          gaugeDirRef.current = -1;
        } else if (next <= 2) {
          next = 2;
          gaugeDirRef.current = 1;
        }
        return next;
      });
    }, 22);

    return () => window.clearInterval(timer);
  }, [activeDrill, rewardBanner, subHits]);

  const finishDrill = (drillId: DrillId) => {
    const meta = DRILLS.find((d) => d.id === drillId);
    if (!meta) return;
    const payload: TrainingCompletion = {
      drillId,
      xpEarned: meta.xp,
      techniqueUnlocked: meta.technique,
      statDelta: meta.statDelta,
    };
    soundFx.playVictory();
    setRewardBanner(payload);
    onCompleteDrill(payload);
  };

  const launchDrill = (id: DrillId) => {
    soundFx.playConfirm();
    setActiveDrill(id);
    setRewardBanner(null);
    setTechStepIndex(0);
    setTechMistake(null);
    setRoundIndex(0);
    setFeedback(null);
    setGaugePos(15);
    setSubHits(0);
    setSubFeedback(null);
  };

  const handleTechniquePick = (stepId: string) => {
    const expected = TECHNIQUE_STEPS[techStepIndex];
    if (stepId === expected.id) {
      soundFx.playSweep();
      setTechMistake(null);
      if (techStepIndex + 1 >= TECHNIQUE_STEPS.length) {
        finishDrill('technique');
      } else {
        setTechStepIndex((prev) => prev + 1);
      }
    } else {
      soundFx.playHit();
      setTechMistake('Orden incorrecto. Recuerda construir el control paso a paso desde el agarre.');
    }
  };

  const handleQuizPick = (drillId: 'defense' | 'grappling', optionIndex: number, correctIndex: number, total: number) => {
    if (optionIndex === correctIndex) {
      soundFx.playSweep();
      setFeedback('¡Ejecución limpia! Excelente lectura de palanca.');
      if (roundIndex + 1 >= total) {
        finishDrill(drillId);
      } else {
        setRoundIndex((prev) => prev + 1);
      }
    } else {
      soundFx.playHit();
      setFeedback('Esa reacción cede control al rival. Analiza la postura e inténtalo de nuevo.');
    }
  };

  const handleLockTiming = () => {
    if (gaugePos >= 38 && gaugePos <= 62) {
      soundFx.playSubmission();
      const nextHits = subHits + 1;
      setSubHits(nextHits);
      setSubFeedback(`¡TIMING PERFECTO! Presión asegurada (${nextHits}/3).`);
      if (nextHits >= 3) {
        finishDrill('submission');
      }
    } else {
      soundFx.playHit();
      setSubFeedback('Demasiado pronto o tarde. Apunta al núcleo carmesí (38% – 62%).');
    }
  };

  const completedCount = DRILLS.filter((d) => (player.completedDrills[d.id] ?? 0) > 0).length;
  const overallTrainingPct = Math.round((completedCount / DRILLS.length) * 100);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header + Training Mastery Progress */}
      <div className="flex flex-col gap-5 border-b border-white/[0.08] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[#9D9992]">
            <span className="font-bold text-[#FF2A3C]">TRAINING MODE</span>
            <span aria-hidden="true">·</span>
            <span>DOJO DRILLS &amp; SKILL UPGRADES</span>
          </div>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#F2EFE9] sm:text-5xl">
            ENTRENA, MEJORA TUS STATS Y GANA XP
          </h1>
        </div>

        <div className="w-full md:w-72">
          <div className="flex items-center justify-between font-mono text-xs tabular-nums">
            <span className="text-[#C9C5BE]">MAESTRÍA DE DRILLS</span>
            <span className="font-bold text-[#FF2A3C]">
              {completedCount}/{DRILLS.length} ({overallTrainingPct}%)
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full bg-white/[0.1]">
            <div
              className="h-full bg-gradient-to-r from-[#8B1116] to-[#FF2A3C] transition-all duration-300"
              style={{ width: `${Math.max(4, overallTrainingPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4 Training Drill Cards */}
      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {DRILLS.map((drill) => {
          const timesCompleted = player.completedDrills[drill.id] ?? 0;
          const isSelected = activeDrill === drill.id;
          return (
            <button
              key={drill.id}
              type="button"
              onClick={() => launchDrill(drill.id)}
              className={`group relative flex flex-col justify-between border p-5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#DC2626] cursor-pointer ${
                isSelected
                  ? 'border-[#DC2626] bg-[#181115]'
                  : 'border-white/[0.1] bg-[#101015] hover:border-[#DC2626]/70 hover:bg-[#15151C]'
              }`}
            >
              <CornerBrackets active={isSelected} />
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#FF2A3C] tabular-nums">
                    +{drill.xp} XP
                  </span>
                  <HankoSeal kanji={drill.kanji} size="sm" />
                </div>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-[#F2EFE9] group-hover:text-[#FF2A3C] transition-colors">
                  {drill.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#C9C5BE]">{drill.subtitle}</p>
              </div>

              <div className="mt-5 border-t border-white/[0.08] pt-3 text-xs">
                <div className="font-mono font-bold text-[#E5E1D9]">{drill.statRewardLabel}</div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-[#9D9992]">
                  <span>
                    {timesCompleted > 0 ? `Completado ${timesCompleted}x` : 'Sin completar'}
                  </span>
                  {timesCompleted > 0 && <CheckCircle2 className="h-3.5 w-3.5 text-[#FF2A3C]" />}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Drill Arena */}
      <div className="mt-8 border border-white/[0.1] bg-[#101015] p-6 sm:p-8">
        {!activeDrill ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Dumbbell className="h-10 w-10 text-[#DC2626]" aria-hidden="true" />
            <h3 className="mt-4 font-display text-3xl font-extrabold text-[#F2EFE9]">
              SELECCIONA UN MÓDULO DE ENTRENAMIENTO
            </h3>
            <p className="mt-2 max-w-lg text-sm text-[#A8A49D]">
              Elige cualquiera de los 4 retos superiores para iniciar una sesión interactiva en el
              tatami, desbloquear técnicas nuevas y aumentar tus atributos RPG.
            </p>
          </div>
        ) : rewardBanner ? (
          <div className="animate-panel-reveal mx-auto max-w-xl py-6 text-center">
            <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center border border-[#DC2626] bg-[#DC2626]/15 text-[#FF2A3C]">
              <Award className="h-7 w-7" />
            </div>
            <div className="font-mono text-xs font-bold tracking-widest text-[#FF2A3C]">
              TRAINING COMPLETE · 修行完了
            </div>
            <h3 className="mt-1 font-display text-4xl font-extrabold text-[#F2EFE9]">
              ¡DRILL SUPERADO!
            </h3>
            <p className="mt-2 text-sm text-[#C9C5BE]">
              Has dominado <strong className="text-[#F2EFE9]">{rewardBanner.techniqueUnlocked}</strong> y tu perfil ha sido actualizado.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-6 border-y border-white/[0.08] py-4 font-mono text-sm">
              <span className="font-bold text-[#FF2A3C] tabular-nums">
                +{rewardBanner.xpEarned} XP
              </span>
              {Object.entries(rewardBanner.statDelta).map(([k, v]) => (
                <span key={k} className="font-bold text-[#F2EFE9] uppercase tabular-nums">
                  +{v} {k}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => launchDrill(activeDrill)}
                className="cut-corner-sm inline-flex items-center gap-2 bg-[#DC2626] px-6 py-3 font-display text-lg font-extrabold text-[#F2EFE9] hover:bg-[#FF2A3C] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>REPETIR DRILL</span>
              </button>
            </div>
          </div>
        ) : activeDrill === 'technique' ? (
          /* DRILL 1: TECHNIQUE SEQUENCE */
          <div className="animate-panel-reveal">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <div className="font-mono text-xs font-bold text-[#FF2A3C]">
                  TECHNIQUE TRAINING · PASO {techStepIndex + 1} / {TECHNIQUE_STEPS.length}
                </div>
                <h3 className="mt-1 font-display text-3xl font-extrabold text-[#F2EFE9]">
                  CADENA DE TRIÁNGULO DESDE GUARDIA
                </h3>
              </div>
              <span className="font-mono text-xs text-[#9D9992] tabular-nums">
                Progreso: {Math.round((techStepIndex / TECHNIQUE_STEPS.length) * 100)}%
              </span>
            </div>

            <div className="mt-4 h-2 w-full bg-white/[0.08]">
              <div
                className="h-full bg-[#DC2626] transition-all duration-300"
                style={{ width: `${(techStepIndex / TECHNIQUE_STEPS.length) * 100}%` }}
              />
            </div>

            <p className="mt-5 text-sm text-[#C9C5BE]">
              Pulsa los pasos en el orden técnico correcto para ejecutar la sumisión sin perder control:
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SHUFFLED_TECHNIQUE_OPTIONS.map((opt) => {
                const alreadyDone =
                  TECHNIQUE_STEPS.findIndex((s) => s.id === opt.id) < techStepIndex;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={alreadyDone}
                    onClick={() => handleTechniquePick(opt.id)}
                    className={`flex items-center justify-between border p-4 text-left text-sm font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                      alreadyDone
                        ? 'border-[#DC2626]/50 bg-[#1A1014] text-[#9D9992]'
                        : 'border-white/15 bg-[#0B0B0F] text-[#F2EFE9] hover:border-[#DC2626]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {alreadyDone && <CheckCircle2 className="h-4 w-4 text-[#FF2A3C]" />}
                  </button>
                );
              })}
            </div>

            {techMistake && (
              <p className="mt-4 text-xs font-medium text-[#FF2A3C]">{techMistake}</p>
            )}
          </div>
        ) : activeDrill === 'defense' ? (
          /* DRILL 2: DEFENSE COUNTERS */
          <div className="animate-panel-reveal">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <div className="font-mono text-xs font-bold text-[#FF2A3C]">
                  DEFENSE TRAINING · AMENAZA {roundIndex + 1} / {DEFENSE_CHALLENGES.length}
                </div>
                <h3 className="mt-1 font-display text-3xl font-extrabold text-[#F2EFE9]">
                  DEFENSA BAJO PRESIÓN
                </h3>
              </div>
              <Shield className="h-6 w-6 text-[#DC2626]" aria-hidden="true" />
            </div>

            <div className="mt-5 border border-[#DC2626]/40 bg-[#150E11] p-5">
              <div className="font-mono text-xs text-[#FF2A3C]">ATAQUE ENTRANTE:</div>
              <p className="mt-1 text-base font-bold text-[#F2EFE9]">
                {DEFENSE_CHALLENGES[roundIndex].threat}
              </p>
            </div>

            <div className="mt-4 space-y-3">
              {DEFENSE_CHALLENGES[roundIndex].options.map((option, idx) => (
                <button
                  key={option}
                  type="button"
                  onClick={() =>
                    handleQuizPick(
                      'defense',
                      idx,
                      DEFENSE_CHALLENGES[roundIndex].correctIndex,
                      DEFENSE_CHALLENGES.length
                    )
                  }
                  className="flex w-full items-center gap-3 border border-white/15 bg-[#0B0B0F] p-4 text-left text-sm font-medium text-[#F2EFE9] transition-colors hover:border-[#DC2626] hover:bg-[#161114] cursor-pointer"
                >
                  <span className="font-mono text-xs font-bold text-[#FF2A3C]">0{idx + 1}</span>
                  <span>{option}</span>
                </button>
              ))}
            </div>

            {feedback && <p className="mt-4 text-xs font-medium text-[#C9C5BE]">{feedback}</p>}
          </div>
        ) : activeDrill === 'submission' ? (
          /* DRILL 3: SUBMISSION TIMING GAUGE */
          <div className="animate-panel-reveal">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <div className="font-mono text-xs font-bold text-[#FF2A3C]">
                  SUBMISSION TRAINING · CIERRES LIMPIOS {subHits} / 3
                </div>
                <h3 className="mt-1 font-display text-3xl font-extrabold text-[#F2EFE9]">
                  TIMING DE FINALIZACIÓN: KIMURA LOCK
                </h3>
              </div>
              <Target className="h-6 w-6 text-[#DC2626]" aria-hidden="true" />
            </div>

            <p className="mt-4 text-sm text-[#C9C5BE]">
              Pulsa <strong className="text-[#F2EFE9]">CERRAR SUMISIÓN</strong> justo cuando el
              indicador blanco cruce la zona carmesí central. Acierta 3 veces para completar el drill.
            </p>

            {/* Moving Arcade Timing Gauge */}
            <div className="relative mt-7 h-12 w-full overflow-hidden border border-white/20 bg-[#08080A]">
              {/* Crimson Sweet-Spot Zone (38% to 62%) */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-[38%] w-[24%] border-x-2 border-[#FF2A3C] bg-[#DC2626]/35"
              />
              {/* Moving Marker */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 w-2.5 -translate-x-1/2 bg-[#F2EFE9] shadow-[0_0_12px_#FFFFFF]"
                style={{ left: `${gaugePos}%` }}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 font-mono text-xs text-[#C9C5BE]">
                <span>Progreso:</span>
                {[1, 2, 3].map((slot) => (
                  <span
                    key={slot}
                    className={`inline-block h-3 w-8 border ${
                      slot <= subHits
                        ? 'border-[#FF2A3C] bg-[#DC2626]'
                        : 'border-white/20 bg-white/5'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleLockTiming}
                className="hover-glitch cut-corner bg-[#DC2626] px-8 py-3.5 font-display text-2xl font-extrabold tracking-wider text-[#F2EFE9] hover:bg-[#FF2A3C] cursor-pointer"
              >
                CERRAR SUMISIÓN!
              </button>
            </div>

            {subFeedback && (
              <p className="mt-4 font-mono text-xs font-bold text-[#FF2A3C]">{subFeedback}</p>
            )}
          </div>
        ) : (
          /* DRILL 4: GRAPPLING PRACTICE */
          <div className="animate-panel-reveal">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <div className="font-mono text-xs font-bold text-[#FF2A3C]">
                  GRAPPLING PRACTICE · ESCENARIO {roundIndex + 1} / {GRAPPLING_SCENARIOS.length}
                </div>
                <h3 className="mt-1 font-display text-3xl font-extrabold text-[#F2EFE9]">
                  TOMA DE DECISIONES EN EL TATAMI
                </h3>
              </div>
              <Zap className="h-6 w-6 text-[#DC2626]" aria-hidden="true" />
            </div>

            <div className="mt-5 border border-white/15 bg-[#0B0B0F] p-5">
              <div className="font-mono text-xs text-[#FF2A3C]">SITUACIÓN DE COMBATE:</div>
              <p className="mt-1 text-base font-bold text-[#F2EFE9]">
                {GRAPPLING_SCENARIOS[roundIndex].prompt}
              </p>
            </div>

            <div className="mt-4 space-y-3">
              {GRAPPLING_SCENARIOS[roundIndex].options.map((option, idx) => (
                <button
                  key={option}
                  type="button"
                  onClick={() =>
                    handleQuizPick(
                      'grappling',
                      idx,
                      GRAPPLING_SCENARIOS[roundIndex].correctIndex,
                      GRAPPLING_SCENARIOS.length
                    )
                  }
                  className="flex w-full items-center gap-3 border border-white/15 bg-[#0B0B0F] p-4 text-left text-sm font-medium text-[#F2EFE9] transition-colors hover:border-[#DC2626] hover:bg-[#161114] cursor-pointer"
                >
                  <span className="font-mono text-xs font-bold text-[#FF2A3C]">0{idx + 1}</span>
                  <span>{option}</span>
                </button>
              ))}
            </div>

            {feedback && <p className="mt-4 text-xs font-medium text-[#C9C5BE]">{feedback}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
