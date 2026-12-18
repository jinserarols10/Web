import type { CombatMove, GiColor, GrapplingPosition } from '../types/game';
import { SafeImage } from './SafeImage';

export type ExchangeVisualState =
  | {
      kind: 'IDLE';
    }
  | {
      kind: 'EXCHANGE';
      id: number;
      playerMove: CombatMove;
      rivalMove: CombatMove;
      winner: 'PLAYER' | 'RIVAL' | 'NEUTRAL';
      playerPopup?: string;
      rivalPopup?: string;
      banner: string;
    };

interface TatamiFightStageProps {
  playerName: string;
  playerAvatar: string;
  playerKanji: string;
  playerGi: GiColor;
  playerBeltHex: string;
  rivalName: string;
  rivalAvatar: string;
  rivalKanji: string;
  rivalGi: GiColor;
  rivalBeltHex: string;
  position: GrapplingPosition;
  exchange: ExchangeVisualState;
}

type SpritePose = 'stance' | 'guard' | 'dash' | 'escape' | 'hit';

function BjjFighterSprite({
  giColor,
  beltHex,
  isPlayer,
  pose,
}: {
  giColor: GiColor;
  beltHex: string;
  isPlayer: boolean;
  pose: SpritePose;
}) {
  const giFill = giColor === 'white' ? '#ECE8DF' : '#191922';
  const giShade = giColor === 'white' ? '#C9C3B8' : '#0E0E14';
  const giStroke = giColor === 'white' ? '#1E1E26' : '#3C3C4A';
  const skin = isPlayer ? '#E5B28A' : '#D9A179';
  const headband = isPlayer ? '#DC2626' : '#6B7280';

  // Adjust limb geometry slightly per BJJ pose for unmistakable classic arcade motion
  const torsoTilt =
    pose === 'dash'
      ? 'rotate(14 70 84)'
      : pose === 'guard'
        ? 'rotate(-10 70 84)'
        : pose === 'escape'
          ? 'rotate(-18 70 84)'
          : pose === 'hit'
            ? 'rotate(-16 70 84)'
            : 'rotate(4 70 84)';

  const frontArmPath =
    pose === 'guard'
      ? 'M 74 62 L 96 56 L 92 78'
      : pose === 'dash'
        ? 'M 74 60 L 116 54 L 128 62'
        : pose === 'escape'
          ? 'M 74 62 L 106 46 L 118 40'
          : pose === 'hit'
            ? 'M 74 62 L 54 44 L 42 36'
            : 'M 74 62 L 104 68 L 114 60';

  const backArmPath =
    pose === 'guard'
      ? 'M 64 62 L 86 64 L 84 82'
      : pose === 'dash'
        ? 'M 62 62 L 102 74 L 118 76'
        : pose === 'hit'
          ? 'M 62 62 L 42 54 L 32 48'
          : 'M 62 62 L 88 76 L 98 70';

  const frontLegPath =
    pose === 'dash'
      ? 'M 74 102 L 104 118 L 118 148'
      : pose === 'guard'
        ? 'M 74 102 L 96 122 L 94 148'
        : 'M 74 102 L 96 124 L 104 148';

  const backLegPath =
    pose === 'dash'
      ? 'M 58 102 L 34 122 L 24 148'
      : pose === 'escape'
        ? 'M 58 102 L 32 126 L 20 148'
        : 'M 58 102 L 42 124 L 36 148';

  return (
    <svg
      viewBox="0 0 140 165"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-36 w-32 sm:h-44 sm:w-40 overflow-visible"
      aria-hidden="true"
    >
      {/* Ground tatami shadow */}
      <ellipse cx="70" cy="153" rx="46" ry="8" fill="#000000" fillOpacity="0.65" />

      {/* Back Leg (Gi Pants) */}
      <path
        d={backLegPath}
        stroke={giShade}
        strokeWidth="18"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={backLegPath}
        stroke={giStroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bare Foot Back */}
      <ellipse cx={pose === 'dash' || pose === 'escape' ? '22' : '34'} cy="150" rx="9" ry="4.5" fill={skin} />

      {/* Front Leg (Gi Pants) */}
      <path
        d={frontLegPath}
        stroke={giFill}
        strokeWidth="19"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={frontLegPath}
        stroke={giStroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bare Foot Front */}
      <ellipse cx={pose === 'dash' ? '120' : pose === 'guard' ? '96' : '106'} cy="150" rx="10" ry="4.5" fill={skin} />

      {/* Upper Body Group */}
      <g transform={torsoTilt}>
        {/* Back Arm */}
        <path
          d={backArmPath}
          stroke={giShade}
          strokeWidth="13"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Gi Jacket Torso */}
        <path
          d="M 52 52 L 84 52 L 88 106 L 48 106 Z"
          fill={giFill}
          stroke={giStroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Traditional V-Lapel Collar */}
        <path d="M 60 52 L 72 78 L 80 52" fill={skin} />
        <path
          d="M 57 52 L 73 84 L 83 52"
          stroke={isPlayer ? '#DC2626' : giStroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Real BJJ Belt around waist + knot + hanging tails */}
        <rect
          x="46"
          y="91"
          width="44"
          height="9"
          rx="1.5"
          fill={beltHex}
          stroke="#08080A"
          strokeWidth="1.5"
        />
        {/* Belt Knot & Tails */}
        <path
          d="M 72 98 L 86 118 M 68 98 L 60 116"
          stroke={beltHex}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <rect x="65" y="90" width="11" height="11" rx="2" fill={beltHex} stroke="#08080A" strokeWidth="1.5" />

        {/* Head & Martial Arts Hair / Headband */}
        <circle cx="70" cy="34" r="15" fill={skin} stroke="#08080A" strokeWidth="2" />
        {/* Anime Spiky Hair Silhouette */}
        <path
          d="M 54 32 C 53 18, 65 13, 76 15 C 84 16, 87 24, 85 31 L 78 26 L 70 28 L 61 25 Z"
          fill="#111116"
        />
        {/* Hachimaki Headband (Crimson for P1, Slate for CPU) */}
        <path d="M 55 29 L 85 28" stroke={headband} strokeWidth="4.5" strokeLinecap="round" />
        {/* Headband trailing ribbon */}
        <path
          d="M 55 29 L 38 25 M 55 31 L 41 34"
          stroke={headband}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Fierce Eye */}
        <path d="M 76 34 L 82 33" stroke="#08080A" strokeWidth="2.4" strokeLinecap="round" />

        {/* Front Arm (Gi Sleeve + Grappling Hand) */}
        <path
          d={frontArmPath}
          stroke={giFill}
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={frontArmPath}
          stroke={giStroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Grappling Fist / Grip Hand */}
        <circle
          cx={pose === 'dash' ? '129' : pose === 'guard' ? '92' : pose === 'escape' ? '119' : pose === 'hit' ? '41' : '115'}
          cy={pose === 'dash' ? '62' : pose === 'guard' ? '79' : pose === 'escape' ? '40' : pose === 'hit' ? '36' : '60'}
          r="5.5"
          fill={skin}
          stroke="#08080A"
          strokeWidth="1.6"
        />
      </g>
    </svg>
  );
}

/* Center-Mat Ground Submission Lock Visual (Armbar / Triangle / Choke Grapple!) */
function GroundSubmissionGrapple({
  playerGi,
  playerBeltHex,
  rivalGi,
  rivalBeltHex,
}: {
  playerGi: GiColor;
  playerBeltHex: string;
  rivalGi: GiColor;
  rivalBeltHex: string;
}) {
  const pFill = playerGi === 'white' ? '#ECE8DF' : '#191922';
  const rFill = rivalGi === 'white' ? '#ECE8DF' : '#191922';

  return (
    <div className="relative flex items-center justify-center">
      {/* Pulsing Crimson Submission Lock Rings */}
      <div
        aria-hidden="true"
        className="animate-shockwave pointer-events-none absolute h-40 w-40 rounded-full border-2 border-[#FF2A3C]"
      />
      <div
        aria-hidden="true"
        className="animate-shockwave pointer-events-none absolute h-28 w-28 rounded-full border border-[#F2EFE9]/70"
      />

      <svg
        viewBox="0 0 260 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="animate-grapple-wrestle h-36 w-64 sm:h-44 sm:w-80 overflow-visible"
        aria-hidden="true"
      >
        {/* Mat shadow */}
        <ellipse cx="130" cy="134" rx="108" ry="11" fill="#000000" fillOpacity="0.72" />

        {/* Anime crimson tension speed lines */}
        <path d="M 16 40 L 66 58 M 244 38 L 194 58 M 22 104 L 64 94 M 238 104 L 196 94" stroke="#FF2A3C" strokeWidth="2.5" strokeLinecap="round" />

        {/* Rival pinned flat on back getting armbar'd */}
        <g>
          {/* Rival legs */}
          <path d="M 162 118 L 210 112 L 232 126" stroke={rFill} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
          {/* Rival torso on mat */}
          <rect x="118" y="102" width="52" height="24" rx="8" fill={rFill} stroke="#444452" strokeWidth="2" />
          <rect x="148" y="101" width="9" height="26" fill={rivalBeltHex} />
          {/* Rival head */}
          <circle cx="110" cy="112" r="13" fill="#D9A179" stroke="#08080A" strokeWidth="2" />
          {/* Rival arm trapped straight up in Armbar */}
          <path d="M 134 106 L 116 74 L 98 62" stroke={rFill} strokeWidth="12" strokeLinecap="round" />
          {/* Rival free hand tapping mat! */}
          <path d="M 156 122 L 178 130" stroke="#D9A179" strokeWidth="7" strokeLinecap="round" />
          <text x="180" y="138" fill="#FF2A3C" fontSize="11" fontFamily="monospace" fontWeight="700">
            TAP!
          </text>
        </g>

        {/* Player executing Flying/Ground Armbar across Rival */}
        <g>
          {/* Player hips & back leaning back */}
          <path d="M 96 106 L 62 120 L 42 110" stroke={pFill} strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
          {/* Player Belt */}
          <rect x="82" y="96" width="10" height="24" rx="2" fill={playerBeltHex} stroke="#08080A" strokeWidth="1.5" />
          {/* Player legs clamped across Rival's chest & neck */}
          <path d="M 96 104 L 128 84 L 154 114" stroke={pFill} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 94 102 L 116 86 L 126 116" stroke={pFill} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
          {/* Player head + red headband */}
          <circle cx="52" cy="96" r="13" fill="#E5B28A" stroke="#08080A" strokeWidth="2" />
          <path d="M 41 91 L 63 89" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
          {/* Player arms cranking Rival's arm */}
          <path d="M 68 98 L 96 72 L 112 72" stroke={pFill} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          {/* Crimson Lock Burst at joint */}
          <circle cx="112" cy="74" r="10" stroke="#FF2A3C" strokeWidth="2.5" fill="rgba(255,42,60,0.28)" />
        </g>
      </svg>
    </div>
  );
}

export function TatamiFightStage({
  playerName,
  playerAvatar,
  playerKanji,
  playerGi,
  playerBeltHex,
  rivalName,
  rivalAvatar,
  rivalKanji,
  rivalGi,
  rivalBeltHex,
  position,
  exchange,
}: TatamiFightStageProps) {
  const isExchanging = exchange.kind === 'EXCHANGE';

  const isGroundSubmission =
    isExchanging && exchange.playerMove === 'SUBMISSION' && exchange.winner === 'PLAYER';

  const isPlayerSweepWin =
    isExchanging && exchange.playerMove === 'SWEEP' && exchange.winner === 'PLAYER';

  const isRivalCounterWin = isExchanging && exchange.winner === 'RIVAL';
  const isPlayerGuard = isExchanging && exchange.playerMove === 'GUARD';
  const isPlayerEscape = isExchanging && exchange.playerMove === 'ESCAPE';

  // Determine Sprite Poses & Animation Classes
  let playerPose: SpritePose = 'stance';
  let rivalPose: SpritePose = 'stance';
  let playerAnimClass = 'animate-fighter-idle';
  let rivalAnimClass = 'animate-fighter-idle-delay';

  if (isExchanging && !isGroundSubmission) {
    if (isPlayerSweepWin) {
      playerPose = 'dash';
      rivalPose = 'hit';
      playerAnimClass = 'animate-dash-right';
      rivalAnimClass = 'animate-sweep-flip-right';
    } else if (isRivalCounterWin) {
      playerPose = 'hit';
      rivalPose = 'dash';
      playerAnimClass =
        exchange.rivalMove === 'SWEEP'
          ? 'animate-sweep-flip-left'
          : 'animate-knockback-left';
      rivalAnimClass = 'animate-dash-left';
    } else if (isPlayerGuard) {
      playerPose = 'guard';
      rivalPose = exchange.rivalMove === 'SWEEP' || exchange.rivalMove === 'SUBMISSION' ? 'dash' : 'guard';
      playerAnimClass = 'animate-guard-brace';
      rivalAnimClass =
        exchange.rivalMove === 'SWEEP' || exchange.rivalMove === 'SUBMISSION'
          ? 'animate-dash-left'
          : 'animate-guard-brace';
    } else if (isPlayerEscape) {
      playerPose = 'escape';
      rivalPose = exchange.winner === 'PLAYER' ? 'hit' : 'dash';
      playerAnimClass = 'animate-escape-roll';
      rivalAnimClass = exchange.winner === 'PLAYER' ? 'animate-knockback-right' : 'animate-dash-left';
    }
  }

  // Horizontal spacing reflects who holds dominant tatami control
  const spacingPadding =
    position === 'MOUNT' || position === 'BACK_CONTROL'
      ? 'px-10 sm:px-24'
      : position === 'TOP_CONTROL'
        ? 'px-8 sm:px-20'
        : 'px-4 sm:px-14';

  const stageShake =
    isExchanging && (isPlayerSweepWin || isRivalCounterWin || isGroundSubmission)
      ? 'animate-arena-shake'
      : '';

  return (
    <div
      key={isExchanging ? exchange.id : 'idle-stage'}
      className={`relative my-4 flex min-h-[240px] flex-col justify-between overflow-hidden sm:min-h-[265px] ${stageShake}`}
    >
      {/* Top Corner Compact Anime Portrait Chips (keeps fighter identity clear) */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 border border-[#DC2626]/60 bg-[#09090D]/90 px-2.5 py-1.5">
          <div className="h-9 w-9 overflow-hidden border border-white/15 bg-[#111116]">
            <SafeImage
              src={playerAvatar}
              alt={playerName}
              fallbackKanji={playerKanji}
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="text-[11px] leading-tight">
            <div className="font-mono font-bold text-[#FF2A3C]">P1 · {playerGi === 'black' ? 'BLACK GI' : 'WHITE GI'}</div>
            <div className="font-display text-base font-bold text-[#F2EFE9]">{playerName}</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 border border-white/20 bg-[#09090D]/90 px-2.5 py-1.5 text-right">
          <div className="text-[11px] leading-tight">
            <div className="font-mono font-bold text-[#9D9992]">CPU · AI</div>
            <div className="font-display text-base font-bold text-[#F2EFE9]">{rivalName}</div>
          </div>
          <div className="h-9 w-9 overflow-hidden border border-white/15 bg-[#111116]">
            <SafeImage
              src={rivalAvatar}
              alt={rivalName}
              fallbackKanji={rivalKanji}
              className="h-full w-full scale-x-[-1] object-cover object-top"
            />
          </div>
        </div>
      </div>

      {/* Perspective Tatami Floor Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-2 h-16 border-t-2 border-[#DC2626]/45 bg-gradient-to-b from-[#161215]/70 to-[#08080A]/90"
      >
        <div className="mx-auto flex h-full max-w-4xl items-center justify-between px-12 opacity-35">
          <span className="h-full w-px -skew-x-[35deg] bg-white/30" />
          <span className="h-full w-px -skew-x-[18deg] bg-white/30" />
          <span className="h-full w-px bg-[#DC2626]/70" />
          <span className="h-full w-px skew-x-[18deg] bg-white/30" />
          <span className="h-full w-px skew-x-[35deg] bg-white/30" />
        </div>
      </div>

      {/* Main 1 vs 1 Fighting Action Zone */}
      <div className={`relative z-10 mt-auto flex items-end justify-between pb-3 ${spacingPadding}`}>
        {isGroundSubmission ? (
          <div className="flex w-full justify-center">
            <GroundSubmissionGrapple
              playerGi={playerGi}
              playerBeltHex={playerBeltHex}
              rivalGi={rivalGi}
              rivalBeltHex={rivalBeltHex}
            />
          </div>
        ) : (
          <>
            {/* Player 1 Sprite */}
            <div className="relative flex flex-col items-center">
              {/* Escape Retro Ghost Afterimage */}
              {isPlayerEscape && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-8 top-0 opacity-30 blur-[1px]"
                >
                  <BjjFighterSprite
                    giColor={playerGi}
                    beltHex={playerBeltHex}
                    isPlayer
                    pose="escape"
                  />
                </div>
              )}

              {/* Floating Damage / Stamina Popup above P1 */}
              {isExchanging && exchange.playerPopup && (
                <div className="animate-float-damage pointer-events-none absolute -top-6 z-20 whitespace-nowrap font-display text-2xl font-extrabold tracking-wide text-[#F2EFE9] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                  {exchange.playerPopup}
                </div>
              )}

              <div className={playerAnimClass}>
                <BjjFighterSprite
                  giColor={playerGi}
                  beltHex={playerBeltHex}
                  isPlayer
                  pose={playerPose}
                />
              </div>

              {/* Guard Block Shield Arc FX */}
              {isPlayerGuard && (
                <svg
                  viewBox="0 0 80 140"
                  fill="none"
                  aria-hidden="true"
                  className="animate-shockwave pointer-events-none absolute -right-6 top-3 h-32 w-16"
                >
                  <path
                    d="M 18 14 C 60 36, 60 104, 18 126"
                    stroke="#FF2A3C"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 10 24 C 44 44, 44 96, 10 116"
                    stroke="#F2EFE9"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>

            {/* Center Impact Slash / Sparks when Sweep or Counter hits */}
            {isExchanging && (isPlayerSweepWin || isRivalCounterWin) && (
              <svg
                viewBox="0 0 120 120"
                fill="none"
                aria-hidden="true"
                className="animate-shockwave pointer-events-none absolute left-1/2 top-1/2 z-20 h-28 w-28 -translate-x-1/2 -translate-y-1/2"
              >
                <path
                  d="M 18 96 L 104 20"
                  stroke="#FF2A3C"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  d="M 32 28 L 92 90"
                  stroke="#F2EFE9"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="60" cy="60" r="34" stroke="#FF2A3C" strokeWidth="2.5" />
              </svg>
            )}

            {/* CPU Rival Sprite (Mirrored facing left) */}
            <div className="relative flex flex-col items-center">
              {/* Floating Damage Popup above Rival */}
              {isExchanging && exchange.rivalPopup && (
                <div className="animate-float-damage pointer-events-none absolute -top-6 z-20 whitespace-nowrap font-display text-2xl font-extrabold tracking-wide text-[#FF2A3C] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                  {exchange.rivalPopup}
                </div>
              )}

              <div className={rivalAnimClass}>
                <div className="scale-x-[-1]">
                  <BjjFighterSprite
                    giColor={rivalGi}
                    beltHex={rivalBeltHex}
                    isPlayer={false}
                    pose={rivalPose}
                  />
                </div>
              </div>

              {/* Tatami Mat Slam Dust Cloud on Sweep */}
              {isPlayerSweepWin && (
                <div
                  aria-hidden="true"
                  className="animate-shockwave pointer-events-none absolute -bottom-1 h-8 w-32 rounded-full bg-[#F2EFE9]/35 blur-sm"
                />
              )}
            </div>
          </>
        )}

        {/* Center Arcade Impact Banner */}
        {isExchanging && exchange.banner && (
          <div
            aria-live="polite"
            className="animate-slash-flash pointer-events-none absolute inset-x-0 top-6 z-30 flex justify-center"
          >
            <div className="cut-corner border border-[#FF2A3C] bg-[#08080A]/95 px-5 py-1.5 font-display text-3xl font-extrabold tracking-widest text-[#FF2A3C] shadow-2xl sm:text-4xl">
              {exchange.banner}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
