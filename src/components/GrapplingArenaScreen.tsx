import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  RotateCcw,
  Shield,
  Swords,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  BELT_LADDER,
  CHARACTERS,
  DOJO_ARENA_BG,
  getBeltForXp,
  RIVALS,
} from '../data/gameData';
import type {
  CombatMove,
  GrapplingPosition,
  PlayerProgress,
  RivalFighter,
} from '../types/game';
import { soundFx } from '../utils/soundFx';
import { CornerBrackets, HankoSeal } from './HankoSeal';
import { SafeImage } from './SafeImage';
import { TatamiFightStage, type ExchangeVisualState } from './TatamiFightStage';

interface MatchOutcome {
  won: boolean;
  bySubmission: boolean;
  rivalId: string;
  xpEarned: number;
  playerPoints: number;
  rivalPoints: number;
  reason: string;
}

interface GrapplingArenaScreenProps {
  mode: 'MINI_GAMES' | 'FIGHT_MODE';
  player: PlayerProgress;
  onMatchComplete: (outcome: MatchOutcome) => void;
  onBackToHub: () => void;
}

const POSITION_META: Record<
  GrapplingPosition,
  { label: string; kanji: string; advantage: 'player' | 'neutral' | 'rival' }
> = {
  STANDING: { label: 'Lucha en Pie', kanji: '立技', advantage: 'neutral' },
  CLOSED_GUARD: { label: 'Guardia Cerrada', kanji: '護身', advantage: 'neutral' },
  TOP_CONTROL: { label: 'Control Superior', kanji: '制圧', advantage: 'player' },
  MOUNT: { label: 'Montada Completa', kanji: '馬乗', advantage: 'player' },
  BACK_CONTROL: { label: 'Toma de Espalda', kanji: '背後', advantage: 'player' },
  PINNED: { label: 'Inmovilizado Abajo', kanji: '劣勢', advantage: 'rival' },
};

const MOVE_BUTTONS: {
  move: CombatMove;
  keyHint: string;
  kanji: string;
  staminaCost: string;
  subtitle: string;
}[] = [
  {
    move: 'GUARD',
    keyHint: '1',
    kanji: '守',
    staminaCost: '+22 EN',
    subtitle: 'Bloquea ataques y recupera energía',
  },
  {
    move: 'ESCAPE',
    keyHint: '2',
    kanji: '抜',
    staminaCost: '-10 EN',
    subtitle: 'Rompe sumisiones y sale de peligro',
  },
  {
    move: 'SWEEP',
    keyHint: '3',
    kanji: '返',
    staminaCost: '-18 EN',
    subtitle: 'Invierte posición y suma puntos (+2)',
  },
  {
    move: 'SUBMISSION',
    keyHint: '4',
    kanji: '極',
    staminaCost: '-26 EN',
    subtitle: 'Finalización letal (Armbar / Choke)',
  },
];

function getNextRivalTelegraph(rival: RivalFighter, rivalStamina: number, pos: GrapplingPosition): {
  intent: CombatMove;
  hint: string;
} {
  if (rivalStamina < 24) {
    return { intent: 'GUARD', hint: 'Respirando hondo · Cerrando guardia defensiva' };
  }
  const roll = Math.random();
  if (pos === 'PINNED') {
    return roll < 0.6
      ? { intent: 'SUBMISSION', hint: '¡Alerta! Busca cerrar una sumisión' }
      : { intent: 'SWEEP', hint: 'Aumentando presión desde arriba' };
  }
  if (pos === 'MOUNT' || pos === 'BACK_CONTROL') {
    return roll < 0.65
      ? { intent: 'ESCAPE', hint: 'Intentando escapar de tu control' }
      : { intent: 'GUARD', hint: 'Protegiendo cuello y brazos' };
  }
  if (rival.aiStyle === 'hunter') {
    if (roll < 0.42) return { intent: 'SUBMISSION', hint: 'Afilando ángulo para llave rápida' };
    if (roll < 0.72) return { intent: 'SWEEP', hint: 'Buscando desequilibrio lateral' };
    return { intent: 'GUARD', hint: 'Esperando tu entrada en guardia' };
  }
  if (rival.aiStyle === 'grappler') {
    if (roll < 0.48) return { intent: 'SWEEP', hint: 'Agarre pesado · Prepara derribo o pase' };
    if (roll < 0.75) return { intent: 'GUARD', hint: 'Bloqueo de hierro en postura baja' };
    return { intent: 'SUBMISSION', hint: 'Cargando estrangulación de solapa' };
  }
  if (rival.aiStyle === 'master') {
    if (roll < 0.34) return { intent: 'SWEEP', hint: 'Lectura fría · Prepara contra-raspado' };
    if (roll < 0.64) return { intent: 'SUBMISSION', hint: 'Trampa táctica hacia sumisión' };
    if (roll < 0.84) return { intent: 'ESCAPE', hint: 'Postura fluida lista para esquivar' };
    return { intent: 'GUARD', hint: 'Guardia impenetrable de maestro' };
  }
  // defensive rookie
  if (roll < 0.45) return { intent: 'GUARD', hint: 'Manteniendo postura defensiva' };
  if (roll < 0.75) return { intent: 'SWEEP', hint: 'Intentando un raspado básico' };
  return { intent: 'ESCAPE', hint: 'Buscando espacio para recolocarse' };
}

export function GrapplingArenaScreen({
  mode,
  player,
  onMatchComplete,
  onBackToHub,
}: GrapplingArenaScreenProps) {
  const playerChar = CHARACTERS.find((c) => c.id === player.characterId) ?? CHARACTERS[0];
  const playerRank = getBeltForXp(player.xp);

  const [selectedRival, setSelectedRival] = useState<RivalFighter>(
    mode === 'MINI_GAMES' ? RIVALS[1] : RIVALS[0]
  );
  const [phase, setPhase] = useState<'SELECT_RIVAL' | 'FIGHTING' | 'RESULT'>(
    mode === 'MINI_GAMES' ? 'FIGHTING' : 'SELECT_RIVAL'
  );

  // Match State
  const [timeLeft, setTimeLeft] = useState(60);
  const [playerControl, setPlayerControl] = useState(100);
  const [playerStamina, setPlayerStamina] = useState(100);
  const [rivalControl, setRivalControl] = useState(selectedRival.maxControl);
  const [rivalStamina, setRivalStamina] = useState(100);
  const [playerPoints, setPlayerPoints] = useState(0);
  const [rivalPoints, setRivalPoints] = useState(0);
  const [position, setPosition] = useState<GrapplingPosition>('STANDING');
  const [telegraph, setTelegraph] = useState(() =>
    getNextRivalTelegraph(selectedRival, 100, 'STANDING')
  );
  const [busy, setBusy] = useState(false);
  const [exchange, setExchange] = useState<ExchangeVisualState>({ kind: 'IDLE' });
  const [centerBanner, setCenterBanner] = useState<string | null>(null);
  const [combatLog, setCombatLog] = useState<string[]>([
    '¡HAJIME! El combate ha comenzado. Lee la postura del rival y elige tu movimiento.',
  ]);
  const [outcome, setOutcome] = useState<MatchOutcome | null>(null);

  const exchangeTimerRef = useRef<number | null>(null);
  const exchangeSeqRef = useRef(0);

  // Computed effective player stats
  const totalStrength = Math.min(100, playerChar.baseStats.strength + player.statBonuses.strength);
  const totalTechnique = Math.min(100, playerChar.baseStats.technique + player.statBonuses.technique);
  const totalDefense = Math.min(100, playerChar.baseStats.defense + player.statBonuses.defense);
  const totalGrappling = Math.min(100, playerChar.baseStats.grappling + player.statBonuses.grappling);

  const startNewMatch = useCallback((rival: RivalFighter) => {
    if (exchangeTimerRef.current) {
      window.clearTimeout(exchangeTimerRef.current);
      exchangeTimerRef.current = null;
    }
    setSelectedRival(rival);
    setTimeLeft(60);
    setPlayerControl(100);
    setPlayerStamina(100);
    setRivalControl(rival.maxControl);
    setRivalStamina(100);
    setPlayerPoints(0);
    setRivalPoints(0);
    setPosition('STANDING');
    setTelegraph(getNextRivalTelegraph(rival, 100, 'STANDING'));
    setBusy(false);
    setExchange({ kind: 'IDLE' });
    setCenterBanner('FIGHT! · 始め');
    setCombatLog([
      `¡HAJIME! Combate contra ${rival.name} (${rival.title}). Usa GUARD, ESCAPE, SWEEP o SUBMISSION.`,
    ]);
    setOutcome(null);
    setPhase('FIGHTING');
    soundFx.playConfirm();

    window.setTimeout(() => setCenterBanner(null), 900);
  }, []);

  const concludeMatch = useCallback(
    (
      won: boolean,
      bySubmission: boolean,
      finalPPoints: number,
      finalRPoints: number,
      reason: string
    ) => {
      if (exchangeTimerRef.current) {
        window.clearTimeout(exchangeTimerRef.current);
        exchangeTimerRef.current = null;
      }
      const baseXp = won
        ? selectedRival.xpReward + (bySubmission ? 60 : 0)
        : 45;
      const kenshinMultiplier = won && playerChar.id === 'kenshin' ? 1.1 : 1;
      const xpEarned = Math.round(baseXp * kenshinMultiplier);

      const finalOutcome: MatchOutcome = {
        won,
        bySubmission,
        rivalId: selectedRival.id,
        xpEarned,
        playerPoints: finalPPoints,
        rivalPoints: finalRPoints,
        reason,
      };
      setOutcome(finalOutcome);
      setPhase('RESULT');
      setBusy(false);

      if (won) {
        soundFx.playVictory();
      } else {
        soundFx.playDefeat();
      }
      onMatchComplete(finalOutcome);
    },
    [onMatchComplete, playerChar.id, selectedRival]
  );

  // Match Countdown Timer
  useEffect(() => {
    if (phase !== 'FIGHTING') return;

    const intervalId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [phase]);

  // Handle Time-Up Decision cleanly
  useEffect(() => {
    if (phase === 'FIGHTING' && timeLeft === 0) {
      const won =
        playerPoints > rivalPoints ||
        (playerPoints === rivalPoints && playerControl >= rivalControl);
      const reason =
        playerPoints !== rivalPoints
          ? won
            ? `Victoria por decisión arbitral (${playerPoints} – ${rivalPoints} pts).`
            : `Derrota por puntos al sonar la campana (${playerPoints} – ${rivalPoints} pts).`
          : won
            ? 'Empate en puntos — Victoria por mayor control posicional en el tatami.'
            : 'Empate en puntos — El rival retuvo mejor control al cierre.';
      concludeMatch(won, false, playerPoints, rivalPoints, reason);
    }
  }, [phase, timeLeft, playerPoints, rivalPoints, playerControl, rivalControl, concludeMatch]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (exchangeTimerRef.current) {
        window.clearTimeout(exchangeTimerRef.current);
      }
    };
  }, []);

  const executeMove = useCallback(
    (playerMove: CombatMove) => {
      if (phase !== 'FIGHTING' || busy) return;

      const staminaCost =
        playerMove === 'GUARD'
          ? 0
          : playerMove === 'ESCAPE'
            ? 10
            : playerMove === 'SWEEP'
              ? 18
              : 26;

      if (playerStamina < staminaCost) {
        setCenterBanner('¡SIN ENERGÍA! USA GUARD');
        soundFx.playHit();
        setCombatLog((prev) => [
          'Stamina insuficiente para esa técnica. Usa GUARD para recuperar aliento.',
          ...prev.slice(0, 4),
        ]);
        window.setTimeout(() => setCenterBanner(null), 700);
        return;
      }

      setBusy(true);

      // Rival picks move (75% follows telegraph, 25% mixes up for realistic AI)
      const rivalMove: CombatMove =
        Math.random() < 0.78
          ? telegraph.intent
          : (['GUARD', 'ESCAPE', 'SWEEP', 'SUBMISSION'][Math.floor(Math.random() * 4)] as CombatMove);

      let nextPControl = playerControl;
      let nextRControl = rivalControl;
      let nextPStamina = Math.max(0, Math.min(100, playerStamina - staminaCost + 6));
      let nextRStamina = Math.max(0, Math.min(100, rivalStamina - (rivalMove === 'GUARD' ? -20 : 14) + 5));
      let nextPPoints = playerPoints;
      let nextRPoints = rivalPoints;
      let nextPos: GrapplingPosition = position;
      let banner = '';
      let logEntry = '';
      let winner: 'PLAYER' | 'RIVAL' | 'NEUTRAL' = 'NEUTRAL';
      let playerPopup: string | undefined;
      let rivalPopup: string | undefined;

      const powerFactor = 0.85 + (totalGrappling + totalStrength) / 520;
      const subFactor = 0.9 + totalTechnique / 260 + (playerChar.id === 'kaede' ? 0.15 : 0);
      const defFactor = 0.85 + totalDefense / 420;
      const sweepCharBonus = playerChar.id === 'takuma' ? 1.15 : 1;
      const staminaRecoverBonus = playerChar.id === 'renji' ? 8 : 0;

      // Resolve BJJ Tactical Exchange
      if (playerMove === 'GUARD') {
        const gain = 22 + staminaRecoverBonus;
        nextPStamina = Math.min(100, nextPStamina + gain);
        soundFx.playGuard();
        playerPopup = `+${gain} EN`;

        if (rivalMove === 'SWEEP' || rivalMove === 'SUBMISSION') {
          const chip = Math.round(7 / defFactor);
          nextPControl = Math.max(0, nextPControl - chip);
          nextPos = 'CLOSED_GUARD';
          banner = 'GUARD BLOCK! · 守';
          rivalPopup = 'BLOCKED!';
          logEntry = `Cerraste tu Guardia a tiempo y neutralizaste el ${rivalMove} de ${selectedRival.name} (+${gain} Stamina).`;
        } else {
          nextPControl = Math.min(100, nextPControl + 6);
          nextPos = 'CLOSED_GUARD';
          banner = 'GUARDIA SÓLIDA · +EN';
          logEntry = `Mantuviste postura defensiva y recuperaste energía frente al ${rivalMove} rival.`;
        }
      } else if (playerMove === 'ESCAPE') {
        nextPStamina = Math.min(100, nextPStamina + staminaRecoverBonus);
        if (rivalMove === 'SUBMISSION' || position === 'PINNED') {
          const counterDmg = Math.round(14 * powerFactor);
          nextRControl = Math.max(0, nextRControl - counterDmg);
          nextPPoints += 2;
          nextPos = 'TOP_CONTROL';
          winner = 'PLAYER';
          playerPopup = '+2 PTS';
          rivalPopup = `-${counterDmg} CTRL`;
          soundFx.playSweep();
          banner = 'COUNTER ESCAPE! +2';
          logEntry = `¡Escape técnico perfecto! Rompiste la amenaza de ${selectedRival.name} y ganaste control superior (+2 pts).`;
        } else if (rivalMove === 'SWEEP') {
          nextPos = 'STANDING';
          playerPopup = 'DODGE!';
          soundFx.playGuard();
          banner = 'ESQUIVA LIMPIA';
          logEntry = `Usaste desplazamiento de cadera para evitar el raspado de ${selectedRival.name}.`;
        } else {
          nextPos = 'STANDING';
          playerPopup = 'RESET';
          soundFx.playGuard();
          banner = 'REPOSICIÓN';
          logEntry = 'Creaste distancia y reiniciaste el intercambio de agarres en pie.';
        }
      } else if (playerMove === 'SWEEP') {
        if (rivalMove === 'SUBMISSION' && position !== 'MOUNT' && position !== 'BACK_CONTROL') {
          // Risk: Caught while shooting/sweeping
          const dmgTaken = Math.round(20 / defFactor);
          nextPControl = Math.max(0, nextPControl - dmgTaken);
          nextRPoints += 2;
          nextPos = 'PINNED';
          winner = 'RIVAL';
          playerPopup = `-${dmgTaken} CTRL`;
          rivalPopup = 'COUNTER +2';
          soundFx.playHit();
          banner = '¡CONTRAATAQUE RIVAL!';
          logEntry = `${selectedRival.name} interceptó tu SWEEP con una llave y tomó ventaja (+2 pts rival).`;
        } else {
          const posBonus = position === 'TOP_CONTROL' ? 3 : 2;
          const dmg = Math.round((rivalMove === 'GUARD' ? 23 : 19) * powerFactor * sweepCharBonus);
          nextRControl = Math.max(0, nextRControl - dmg);
          nextPPoints += posBonus;
          nextPos =
            position === 'TOP_CONTROL'
              ? 'MOUNT'
              : position === 'MOUNT'
                ? 'BACK_CONTROL'
                : 'TOP_CONTROL';
          winner = 'PLAYER';
          playerPopup = `+${posBonus} PTS`;
          rivalPopup = `-${dmg} CTRL`;
          soundFx.playSweep();
          banner = `SWEEP! +${posBonus} PTS`;
          logEntry = `¡Raspado y pase magistral sobre ${selectedRival.name}! Pasas a ${POSITION_META[nextPos].label} (-${dmg} Control rival).`;
        }
      } else if (playerMove === 'SUBMISSION') {
        if (rivalMove === 'ESCAPE' && position !== 'BACK_CONTROL') {
          const counterTaken = Math.round(16 / defFactor);
          nextPControl = Math.max(0, nextPControl - counterTaken);
          nextRPoints += 2;
          nextPos = 'PINNED';
          winner = 'RIVAL';
          playerPopup = `-${counterTaken} CTRL`;
          rivalPopup = 'ESCAPED!';
          soundFx.playHit();
          banner = '¡ESCAPE DEL RIVAL!';
          logEntry = `${selectedRival.name} leyó tu intento de sumisión, escapó y revirtió la posición.`;
        } else {
          const dominantBonus =
            position === 'MOUNT' || position === 'BACK_CONTROL' ? 1.35 : position === 'TOP_CONTROL' ? 1.15 : 1;
          const subDmg = Math.round(26 * subFactor * dominantBonus);
          nextRControl = Math.max(0, nextRControl - subDmg);
          nextPPoints += 4;
          winner = 'PLAYER';
          playerPopup = '+4 PTS';
          rivalPopup = `-${subDmg} LOCK`;
          soundFx.playSubmission();
          banner = nextRControl <= 0 ? 'TAP OUT! · 極' : `SUBMISSION LOCK! -${subDmg}`;
          logEntry =
            nextRControl <= 0
              ? `¡FINALIZACIÓN PERFECTA! ${selectedRival.name} tapea ante tu llave de sumisión.`
              : `¡Encajaste una amenaza profunda de sumisión! ${selectedRival.name} resiste al límite (-${subDmg} Control).`;
        }
      }

      // If rival wasn't countered on non-GUARD moves, rival can still pressure when dominant
      if (
        nextRControl > 0 &&
        playerMove !== 'GUARD' &&
        playerMove !== 'ESCAPE' &&
        rivalMove === 'SWEEP' &&
        winner !== 'RIVAL'
      ) {
        const tradeDmg = Math.round(9 / defFactor);
        nextPControl = Math.max(0, nextPControl - tradeDmg);
      }

      exchangeSeqRef.current += 1;
      setPlayerControl(nextPControl);
      setRivalControl(nextRControl);
      setPlayerStamina(nextPStamina);
      setRivalStamina(nextRStamina);
      setPlayerPoints(nextPPoints);
      setRivalPoints(nextRPoints);
      setPosition(nextPos);
      setCenterBanner(null);
      setExchange({
        kind: 'EXCHANGE',
        id: exchangeSeqRef.current,
        playerMove,
        rivalMove,
        winner,
        playerPopup,
        rivalPopup,
        banner,
      });
      setCombatLog((prev) => [logEntry, ...prev.slice(0, 4)]);

      exchangeTimerRef.current = window.setTimeout(() => {
        setExchange({ kind: 'IDLE' });

        if (nextRControl <= 0) {
          concludeMatch(
            true,
            playerMove === 'SUBMISSION',
            nextPPoints,
            nextRPoints,
            playerMove === 'SUBMISSION'
              ? `¡VICTORIA POR SUMISIÓN (TAP-OUT) contra ${selectedRival.name}!`
              : `¡Dominio posicional absoluto! Quebraste la postura de ${selectedRival.name}.`
          );
          return;
        }

        if (nextPControl <= 0) {
          concludeMatch(
            false,
            false,
            nextPPoints,
            nextRPoints,
            `${selectedRival.name} logró someter tu postura en el tatami. ¡Ajusta tu guardia y vuelve a intentarlo!`
          );
          return;
        }

        setTelegraph(getNextRivalTelegraph(selectedRival, nextRStamina, nextPos));
        setBusy(false);
      }, 680);
    },
    [
      busy,
      concludeMatch,
      phase,
      playerChar.id,
      playerControl,
      playerPoints,
      playerStamina,
      position,
      rivalControl,
      rivalPoints,
      rivalStamina,
      selectedRival,
      telegraph.intent,
      totalDefense,
      totalGrappling,
      totalStrength,
      totalTechnique,
    ]
  );

  // Keyboard shortcuts 1, 2, 3, 4 during live fighting
  useEffect(() => {
    if (phase !== 'FIGHTING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '1') executeMove('GUARD');
      if (e.key === '2') executeMove('ESCAPE');
      if (e.key === '3') executeMove('SWEEP');
      if (e.key === '4') executeMove('SUBMISSION');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, executeMove]);

  // --- STAGE 1: FIGHT MODE RIVAL SELECTOR ---
  if (phase === 'SELECT_RIVAL') {
    return (
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-[#9D9992]">
              <span className="font-bold text-[#FF2A3C]">FIGHT MODE</span>
              <span aria-hidden="true">·</span>
              <span>DOJO TOURNAMENT LADDER</span>
            </div>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#F2EFE9] sm:text-5xl">
              ELIGE TU OPONENTE EN EL TATAMI
            </h1>
          </div>
          <HankoSeal kanji="試" size="md" />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {RIVALS.map((rival) => {
            const defeated = player.defeatedRivals.includes(rival.id);
            const belt = BELT_LADDER.find((b) => b.id === rival.beltId) ?? BELT_LADDER[0];
            return (
              <article
                key={rival.id}
                className={`relative flex flex-col justify-between border bg-[#101015] transition-colors ${
                  defeated ? 'border-[#DC2626]/55' : 'border-white/[0.1] hover:border-[#DC2626]'
                }`}
              >
                <CornerBrackets active={defeated} />
                <div>
                  <div className="relative h-56 overflow-hidden bg-[#08080A]">
                    <SafeImage
                      src={rival.image}
                      alt={rival.name}
                      fallbackKanji={rival.kanji}
                      className="h-full w-full object-cover object-top"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#101015] via-transparent to-[#08080A]/40"
                    />
                    <div className="absolute top-3 left-3 bg-[#08080A]/85 px-2.5 py-1 font-mono text-[11px] font-bold text-[#FF2A3C]">
                      {rival.rankLabel}
                    </div>
                    {defeated && (
                      <div className="absolute top-3 right-3 inline-flex items-center gap-1 bg-[#DC2626] px-2 py-1 font-mono text-[10px] font-bold text-[#F2EFE9]">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>VENCIDO</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs text-[#9D9992]">
                      <span>{rival.difficulty}</span>
                      <span className="font-mono font-bold text-[#FF2A3C] tabular-nums">
                        +{rival.xpReward} XP
                      </span>
                    </div>
                    <h2 className="mt-1 font-display text-2xl font-extrabold text-[#F2EFE9]">
                      {rival.name}
                    </h2>
                    <div className="text-xs font-medium text-[#C9C5BE]">{rival.title}</div>

                    {/* Rival Belt Strip */}
                    <div className="mt-3 flex items-center gap-2 text-xs text-[#9D9992]">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-8 border border-white/25"
                        style={{ backgroundColor: belt.beltHex }}
                      />
                      <span>{belt.name}</span>
                    </div>

                    <p className="mt-3 text-xs italic leading-relaxed text-[#9D9992]">
                      {rival.quote}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <button
                    type="button"
                    onClick={() => startNewMatch(rival)}
                    className="hover-glitch cut-corner-sm flex w-full items-center justify-center gap-2 bg-[#DC2626] px-4 py-3 font-display text-lg font-extrabold tracking-wider text-[#F2EFE9] transition-colors hover:bg-[#FF2A3C] cursor-pointer"
                  >
                    <Swords className="h-4 w-4" aria-hidden="true" />
                    <span>{defeated ? 'REVANCHA' : 'COMBATIR'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  // --- STAGE 2 & 3: LIVE GRAPPLING ARENA & ARCADE VICTORY/DEFEAT OVERLAY ---
  const rivalBelt = BELT_LADDER.find((b) => b.id === selectedRival.beltId) ?? BELT_LADDER[0];
  const rivalControlPct = Math.max(0, Math.round((rivalControl / selectedRival.maxControl) * 100));
  const posMeta = POSITION_META[position];

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Arcade Top Match Scoreboard & Timer */}
      <div className="grid grid-cols-1 gap-4 border border-white/[0.1] bg-[#101015] p-4 sm:grid-cols-12 sm:items-center">
        {/* Player Control & Stamina */}
        <div className="sm:col-span-5">
          <div className="flex items-baseline justify-between">
            <div className="flex items-center gap-2">
              <span className="font-display text-2xl font-extrabold text-[#F2EFE9]">
                {player.playerName}
              </span>
              <span className="font-mono text-xs text-[#9D9992]">{playerRank.belt.name}</span>
            </div>
            <span className="font-mono text-xs font-bold text-[#F2EFE9] tabular-nums">
              CONTROL {playerControl}/100
            </span>
          </div>
          <div className="mt-1.5 h-3 w-full bg-white/[0.1]">
            <div
              className="h-full bg-gradient-to-r from-[#991B1B] to-[#FF2A3C] transition-all duration-300"
              style={{ width: `${playerControl}%` }}
            />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-mono text-[11px] text-[#9D9992] tabular-nums">
              STAMINA {playerStamina}/100
            </span>
            <div className="h-1.5 flex-1 bg-white/[0.08]">
              <div
                className="h-full bg-[#F2EFE9] transition-all duration-300"
                style={{ width: `${playerStamina}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center Match Timer & Scoreboard */}
        <div className="flex flex-col items-center justify-center border-y border-white/[0.08] py-2 sm:col-span-2 sm:border-x sm:border-y-0 sm:py-0">
          <div className="flex items-center gap-1.5 font-mono text-xs text-[#9D9992]">
            <Timer className="h-3.5 w-3.5 text-[#FF2A3C]" aria-hidden="true" />
            <span>ROUND CLOCK</span>
          </div>
          <div
            className={`font-display text-4xl font-extrabold leading-none tabular-nums ${
              timeLeft <= 10 ? 'text-[#FF2A3C]' : 'text-[#F2EFE9]'
            }`}
          >
            {String(timeLeft).padStart(2, '0')}s
          </div>
          <div className="mt-1 font-mono text-sm font-bold text-[#F2EFE9] tabular-nums">
            <span className="text-[#FF2A3C]">{playerPoints}</span>
            <span className="mx-2 text-[#9D9992]">PTS</span>
            <span>{rivalPoints}</span>
          </div>
        </div>

        {/* Rival Control & Stamina */}
        <div className="sm:col-span-5">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-xs font-bold text-[#F2EFE9] tabular-nums">
              CONTROL {rivalControl}/{selectedRival.maxControl}
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-[#9D9992]">{rivalBelt.name}</span>
              <span className="font-display text-2xl font-extrabold text-[#F2EFE9]">
                {selectedRival.name}
              </span>
            </div>
          </div>
          <div className="mt-1.5 h-3 w-full bg-white/[0.1]">
            <div
              className="ml-auto h-full bg-gradient-to-l from-[#991B1B] to-[#FF2A3C] transition-all duration-300"
              style={{ width: `${rivalControlPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 bg-white/[0.08]">
              <div
                className="ml-auto h-full bg-[#C9C5BE] transition-all duration-300"
                style={{ width: `${rivalStamina}%` }}
              />
            </div>
            <span className="font-mono text-[11px] text-[#9D9992] tabular-nums">
              STAMINA {rivalStamina}/100
            </span>
          </div>
        </div>
      </div>

      {/* Live Tatami Stage Arena */}
      <div className="relative mt-4 overflow-hidden border border-white/[0.12] bg-[#08080A]">
        <div className="relative min-h-[340px] sm:min-h-[390px] flex flex-col justify-between p-5 sm:p-8">
          {/* Dojo Stage Background */}
          <div className="absolute inset-0">
            <SafeImage
              src={DOJO_ARENA_BG}
              alt="Tatami del Dojo"
              fallbackKanji="道場"
              className="h-full w-full object-cover opacity-55"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#08080A] via-[#08080A]/55 to-[#08080A]/75"
            />
          </div>

          {/* Active Position & AI Telegraph Strip */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 border border-white/15 bg-[#08080A]/90 px-3.5 py-2 text-xs">
              <span className="font-[var(--font-jp)] text-base font-bold text-[#FF2A3C]">
                {posMeta.kanji}
              </span>
              <div>
                <div className="font-mono text-[10px] text-[#9D9992]">POSICIÓN ACTUAL</div>
                <div className="font-bold text-[#F2EFE9]">{posMeta.label}</div>
              </div>
            </div>

            {phase === 'FIGHTING' && (
              <div className="flex items-center gap-2 border border-[#DC2626]/45 bg-[#160D10]/90 px-3.5 py-2 text-xs">
                <Flame className="h-4 w-4 shrink-0 text-[#FF2A3C]" aria-hidden="true" />
                <span className="text-[#F2EFE9]">
                  <strong className="font-mono text-[#FF2A3C]">IA RIVAL:</strong> {telegraph.hint}
                </span>
              </div>
            )}
          </div>

          {/* Classic 1v1 Animated BJJ Fighters on the Tatami */}
          <div className="relative z-10">
            <TatamiFightStage
              playerName={player.playerName}
              playerAvatar={playerChar.image}
              playerKanji={playerChar.kanji}
              playerGi={player.giColor}
              playerBeltHex={playerRank.belt.beltHex}
              rivalName={selectedRival.name}
              rivalAvatar={selectedRival.image}
              rivalKanji={selectedRival.kanji}
              rivalGi={selectedRival.giColor}
              rivalBeltHex={rivalBelt.beltHex}
              position={position}
              exchange={exchange}
            />

            {/* Start / Stamina Warning Banner */}
            {centerBanner && (
              <div
                aria-live="polite"
                className="animate-slash-flash pointer-events-none absolute inset-x-0 top-1/2 z-30 -translate-y-1/2 flex justify-center"
              >
                <div className="cut-corner border border-[#FF2A3C] bg-[#08080A]/95 px-6 py-2.5 font-display text-3xl font-extrabold tracking-widest text-[#FF2A3C] shadow-2xl sm:text-5xl">
                  {centerBanner}
                </div>
              </div>
            )}
          </div>

          {/* Live Combat Ticker Log */}
          <div className="relative z-10 border-t border-white/[0.1] bg-[#08080A]/85 px-4 py-2.5 text-xs text-[#E5E1D9]">
            <span className="mr-2 font-mono font-bold text-[#FF2A3C]">COMBAT LOG:</span>
            <span>{combatLog[0]}</span>
          </div>

          {/* Arcade Victory / Defeat Overlay */}
          {phase === 'RESULT' && outcome && (
            <div
              role="dialog"
              aria-label={outcome.won ? 'Victoria' : 'Derrota'}
              className="animate-panel-reveal absolute inset-0 z-30 flex items-center justify-center bg-[#08080A]/92 p-6 backdrop-blur-sm"
            >
              <div className="relative w-full max-w-lg border border-[#DC2626] bg-[#101015] p-6 text-center sm:p-8">
                <CornerBrackets active />
                <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center border border-[#DC2626] bg-[#DC2626]/15 text-[#FF2A3C]">
                  {outcome.won ? <Trophy className="h-7 w-7" /> : <Shield className="h-7 w-7" />}
                </div>

                <div className="font-mono text-xs font-bold tracking-[0.2em] text-[#FF2A3C]">
                  {outcome.won
                    ? outcome.bySubmission
                      ? 'TAP OUT · IPPON'
                      : 'MATCH COMPLETE'
                    : 'DEFEAT · KEEP TRAINING'}
                </div>

                <h2 className="mt-1 font-display text-5xl font-extrabold tracking-tight text-[#F2EFE9]">
                  {outcome.won ? 'VICTORY!' : 'DEFEAT'}
                </h2>

                <p className="mt-2 text-sm text-[#C9C5BE]">{outcome.reason}</p>

                <dl className="mt-5 grid grid-cols-3 gap-3 border-y border-white/[0.08] py-4">
                  <div>
                    <dt className="text-[11px] text-[#9D9992]">Tus Puntos</dt>
                    <dd className="font-mono text-2xl font-bold text-[#F2EFE9] tabular-nums">
                      {outcome.playerPoints}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#9D9992]">Puntos Rival</dt>
                    <dd className="font-mono text-2xl font-bold text-[#9D9992] tabular-nums">
                      {outcome.rivalPoints}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#9D9992]">Recompensa</dt>
                    <dd className="font-mono text-2xl font-bold text-[#FF2A3C] tabular-nums">
                      +{outcome.xpEarned} XP
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => startNewMatch(selectedRival)}
                    className="hover-glitch cut-corner-sm inline-flex items-center gap-2 bg-[#DC2626] px-6 py-3 font-display text-xl font-extrabold tracking-wider text-[#F2EFE9] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FF2A3C] cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>PLAY AGAIN</span>
                  </button>

                  {mode === 'FIGHT_MODE' && (
                    <button
                      type="button"
                      onClick={() => setPhase('SELECT_RIVAL')}
                      className="border border-white/20 bg-[#14141B] px-5 py-3 font-display text-lg font-bold text-[#F2EFE9] whitespace-nowrap shrink-0 transition-colors hover:border-[#DC2626] cursor-pointer"
                    >
                      OTRO RIVAL
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onBackToHub}
                    className="border border-white/15 px-5 py-3 font-display text-lg font-bold text-[#C9C5BE] whitespace-nowrap shrink-0 transition-colors hover:border-white/40 hover:text-[#F2EFE9] cursor-pointer"
                  >
                    MAIN HUB
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* On-Screen Arcade Action Controls: GUARD, ESCAPE, SWEEP, SUBMISSION */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {MOVE_BUTTONS.map((btn) => {
          const isSubmission = btn.move === 'SUBMISSION';
          const costNum =
            btn.move === 'GUARD' ? 0 : btn.move === 'ESCAPE' ? 10 : btn.move === 'SWEEP' ? 18 : 26;
          const lackingStamina = playerStamina < costNum;

          return (
            <button
              key={btn.move}
              type="button"
              disabled={busy || phase !== 'FIGHTING'}
              onClick={() => executeMove(btn.move)}
              className={`group relative flex flex-col justify-between border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#DC2626] cursor-pointer disabled:opacity-50 ${
                lackingStamina
                  ? 'border-white/10 bg-[#0D0D11] opacity-55'
                  : isSubmission
                    ? 'border-[#DC2626] bg-[#1A0E12] hover:bg-[#261116]'
                    : 'border-white/15 bg-[#111117] hover:border-[#DC2626] hover:bg-[#171216]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center border border-white/20 bg-[#08080A] font-mono text-xs font-bold text-[#F2EFE9]">
                    {btn.keyHint}
                  </span>
                  <span className="font-display text-2xl font-extrabold tracking-wide text-[#F2EFE9] group-hover:text-[#FF2A3C]">
                    {btn.move}
                  </span>
                </div>
                <span className="font-[var(--font-jp)] text-xl font-bold text-[#DC2626]">
                  {btn.kanji}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                <span className="text-[#A8A49D]">{btn.subtitle}</span>
                <span
                  className={`font-mono font-bold tabular-nums shrink-0 ${
                    btn.move === 'GUARD' ? 'text-[#F2EFE9]' : 'text-[#FF2A3C]'
                  }`}
                >
                  {btn.staminaCost}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Opponent Switch in Grappling Challenge Mode */}
      {mode === 'MINI_GAMES' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-xs text-[#9D9992]">
          <div className="flex items-center gap-2">
            <Zap className="h-3.5 w-3.5 text-[#DC2626]" aria-hidden="true" />
            <span>Atajos de teclado: pulsa 1 (GUARD), 2 (ESCAPE), 3 (SWEEP), 4 (SUBMISSION).</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span>Cambiar rival de sparring:</span>
            {RIVALS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => startNewMatch(r)}
                className={`border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  selectedRival.id === r.id
                    ? 'border-[#DC2626] bg-[#DC2626] text-[#F2EFE9]'
                    : 'border-white/15 bg-[#101015] text-[#C9C5BE] hover:border-white/35'
                }`}
              >
                {r.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
