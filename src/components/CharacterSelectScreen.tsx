import { useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { BELT_LADDER, CHARACTERS } from '../data/gameData';
import type { BeltId, GiColor } from '../types/game';
import { CornerBrackets, HankoSeal, InkBrushDivider } from './HankoSeal';
import { SafeImage } from './SafeImage';

interface CharacterSelectScreenProps {
  initialName?: string;
  initialCharacterId?: string;
  initialGiColor?: GiColor;
  initialBeltId?: BeltId;
  onConfirmCharacter: (payload: {
    playerName: string;
    characterId: string;
    giColor: GiColor;
    startingBeltId: BeltId;
  }) => void;
}

const STAT_LABELS: { key: keyof (typeof CHARACTERS)[number]['baseStats']; label: string }[] = [
  { key: 'strength', label: 'STRENGTH' },
  { key: 'technique', label: 'TECHNIQUE' },
  { key: 'defense', label: 'DEFENSE' },
  { key: 'agility', label: 'AGILITY' },
  { key: 'grappling', label: 'GRAPPLING' },
];

export function CharacterSelectScreen({
  initialName = '',
  initialCharacterId = CHARACTERS[0].id,
  initialGiColor = 'black',
  initialBeltId = 'white',
  onConfirmCharacter,
}: CharacterSelectScreenProps) {
  const [selectedId, setSelectedId] = useState(initialCharacterId);
  const [giColor, setGiColor] = useState<GiColor>(initialGiColor);
  const [beltId, setBeltId] = useState<BeltId>(initialBeltId);
  const [playerName, setPlayerName] = useState(initialName);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeChar = CHARACTERS.find((c) => c.id === selectedId) ?? CHARACTERS[0];
  const activeBelt = BELT_LADDER.find((b) => b.id === beltId) ?? BELT_LADDER[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = playerName.trim();
    if (cleaned.length < 2) {
      setErrorMsg('Introduce un nombre de luchador de al menos 2 caracteres.');
      return;
    }
    setErrorMsg(null);
    onConfirmCharacter({
      playerName: cleaned,
      characterId: activeChar.id,
      giColor,
      startingBeltId: beltId,
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3 text-xs font-mono text-[#9D9992]">
            <span className="font-bold text-[#FF2A3C]">STEP 01</span>
            <span aria-hidden="true">·</span>
            <span>CHARACTER SELECT</span>
            <span aria-hidden="true">·</span>
            <span className="font-[var(--font-jp)] text-[#F2EFE9]/80">選手選択</span>
          </div>
          <h1 className="mt-2 font-display text-[clamp(2.5rem,5vw,4rem)] font-extrabold leading-[0.95] tracking-tight text-[#F2EFE9]">
            CREA TU LUCHADOR DE JIU-JITSU
          </h1>
        </div>
        <HankoSeal kanji="挑" size="md" />
      </div>

      {/* 4-Character Fighting Game Roster */}
      <div
        role="tablist"
        aria-label="Seleccionar personaje"
        className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {CHARACTERS.map((char) => {
          const isSelected = char.id === activeChar.id;
          return (
            <button
              key={char.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(char.id)}
              className={`group relative flex items-center gap-3.5 border p-3 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#DC2626] cursor-pointer ${
                isSelected
                  ? 'border-[#DC2626] bg-[#171114]'
                  : 'border-white/[0.09] bg-[#111116] hover:border-white/25 hover:bg-[#17171E]'
              }`}
            >
              <CornerBrackets active={isSelected} />
              <div className="h-16 w-14 shrink-0 overflow-hidden bg-[#08080A]">
                <SafeImage
                  src={char.image}
                  alt={char.name}
                  fallbackKanji={char.kanji}
                  className={`h-full w-full object-cover object-top transition-transform duration-200 ${
                    isSelected ? 'scale-105' : 'grayscale-[30%] group-hover:grayscale-0'
                  }`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-[#FF2A3C]">{char.code}</span>
                  <span className="font-[var(--font-jp)] text-[#C9C5BE]">{char.kanji}</span>
                </div>
                <div className="mt-0.5 truncate font-display text-2xl font-extrabold leading-none text-[#F2EFE9]">
                  {char.name}
                </div>
                <div className="mt-1 truncate text-[11px] text-[#9D9992]">{char.alias}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split: Character Showcase + Customization Form */}
      <div
        key={activeChar.id}
        className="animate-panel-reveal mt-7 grid grid-cols-1 items-stretch border border-white/[0.1] bg-[#101015] lg:grid-cols-12"
      >
        {/* Left: Anime Portrait + Visual Gi & Belt Loadout Preview */}
        <div className="relative min-h-[380px] overflow-hidden border-b border-white/[0.08] bg-[#08080A] lg:col-span-5 lg:min-h-[560px] lg:border-r lg:border-b-0">
          <SafeImage
            src={activeChar.image}
            alt={`Ilustración anime de ${activeChar.name}`}
            fallbackKanji={activeChar.kanji}
            className="h-full w-full object-cover object-top"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#08080A] via-transparent to-[#08080A]/30"
          />

          {/* Top Kanji & Gi Preview Indicator */}
          <div className="absolute top-5 left-5 flex items-center gap-3">
            <HankoSeal kanji={activeChar.kanji} size="md" className="bg-[#08080A]/90" />
            <div className="bg-[#08080A]/85 px-3 py-1.5 border border-white/10 text-xs">
              <div className="font-mono font-bold text-[#FF2A3C]">
                {giColor === 'black' ? 'BLACK GI · 黒道着' : 'WHITE GI · 白道着'}
              </div>
              <div className="text-[#C9C5BE]">{activeBelt.name}</div>
            </div>
          </div>

          {/* Bottom Loadout Preview Strip */}
          <div className="absolute inset-x-5 bottom-5">
            <div className="font-display text-4xl font-extrabold leading-none text-[#F2EFE9]">
              {playerName.trim() || activeChar.name}
            </div>
            <div className="mt-1 text-xs text-[#C9C5BE]">
              {activeChar.style}
            </div>
            {/* Live Belt Preview Bar */}
            <div
              aria-hidden="true"
              className="mt-3 flex h-4 w-full overflow-hidden border border-white/20"
              style={{ backgroundColor: activeBelt.beltHex }}
            >
              <div className="ml-auto h-full w-12" style={{ backgroundColor: activeBelt.barHex }} />
            </div>
          </div>
        </div>

        {/* Right: Stats + Name, Gi & Belt Selection Form */}
        <form onSubmit={handleSubmit} className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-3xl font-extrabold text-[#F2EFE9]">
                  {activeChar.name} — {activeChar.alias}
                </h2>
                <p className="mt-1 text-sm text-[#C9C5BE]">{activeChar.bio}</p>
              </div>
            </div>

            <div className="mt-3 text-xs font-medium text-[#FF2A3C]">
              Habilidad de estilo: <span className="text-[#F2EFE9]">{activeChar.passiveBonus}</span>
            </div>

            {/* 5 Mandatory Stats: STRENGTH, TECHNIQUE, DEFENSE, AGILITY, GRAPPLING */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {STAT_LABELS.map(({ key, label }) => {
                const val = activeChar.baseStats[key];
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="font-bold text-[#E5E1D9]">{label}</span>
                      <span className="font-bold text-[#FF2A3C] tabular-nums">{val}</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full bg-white/[0.08]">
                      <div
                        className="h-full bg-gradient-to-r from-[#8B1116] to-[#FF2A3C] transition-all duration-300"
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <InkBrushDivider className="my-6" />

            {/* Player Customization Controls */}
            <div className="space-y-5">
              {/* Player Name */}
              <div>
                <label
                  htmlFor="fighter-name-input"
                  className="block font-mono text-xs font-bold tracking-wider text-[#C9C5BE] uppercase"
                >
                  Nombre de Jugador
                </label>
                <input
                  id="fighter-name-input"
                  type="text"
                  maxLength={22}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder={`Ej. ${activeChar.name} o tu nombre real`}
                  className="mt-2 w-full border border-white/15 bg-[#09090D] px-4 py-3 text-sm font-semibold text-[#F2EFE9] placeholder:text-[#66635E] focus:border-[#DC2626] focus:outline-none"
                />
              </div>

              {/* Kimono Color Selector */}
              <div>
                <span className="block font-mono text-xs font-bold tracking-wider text-[#C9C5BE] uppercase">
                  Seleccionar Kimono (Gi)
                </span>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setGiColor('black')}
                    className={`flex items-center justify-between border px-4 py-3 text-left transition-colors cursor-pointer ${
                      giColor === 'black'
                        ? 'border-[#DC2626] bg-[#181215]'
                        : 'border-white/12 bg-[#0C0C10] hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="h-5 w-5 border border-white/30 bg-[#141418]"
                      />
                      <div>
                        <div className="text-sm font-bold text-[#F2EFE9]">Black Gi</div>
                        <div className="text-[11px] text-[#9D9992]">Kimono Negro</div>
                      </div>
                    </div>
                    {giColor === 'black' && <Check className="h-4 w-4 text-[#FF2A3C]" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setGiColor('white')}
                    className={`flex items-center justify-between border px-4 py-3 text-left transition-colors cursor-pointer ${
                      giColor === 'white'
                        ? 'border-[#DC2626] bg-[#181215]'
                        : 'border-white/12 bg-[#0C0C10] hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="h-5 w-5 border border-black/30 bg-[#F2EFE9]"
                      />
                      <div>
                        <div className="text-sm font-bold text-[#F2EFE9]">White Gi</div>
                        <div className="text-[11px] text-[#9D9992]">Kimono Blanco</div>
                      </div>
                    </div>
                    {giColor === 'white' && <Check className="h-4 w-4 text-[#FF2A3C]" />}
                  </button>
                </div>
              </div>

              {/* Starting Belt Selector */}
              <div>
                <span className="block font-mono text-xs font-bold tracking-wider text-[#C9C5BE] uppercase">
                  Cinturón Inicial
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {BELT_LADDER.map((belt) => {
                    const selected = belt.id === beltId;
                    return (
                      <button
                        key={belt.id}
                        type="button"
                        onClick={() => setBeltId(belt.id)}
                        className={`border p-2.5 text-left transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#DC2626] bg-[#181215]'
                            : 'border-white/12 bg-[#0C0C10] hover:border-white/30'
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className="flex h-2.5 w-full overflow-hidden border border-white/20"
                          style={{ backgroundColor: belt.beltHex }}
                        >
                          <div className="ml-auto h-full w-4" style={{ backgroundColor: belt.barHex }} />
                        </div>
                        <div className="mt-2 font-display text-sm font-bold text-[#F2EFE9]">
                          {belt.name.replace(' Belt', '')}
                        </div>
                        <div className="font-mono text-[10px] text-[#9D9992] tabular-nums">
                          {belt.xpRequired} XP
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 border border-[#FF2A3C]/60 bg-[#DC2626]/15 px-4 py-2.5 text-xs text-[#F2EFE9]"
              >
                {errorMsg}
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
            <span className="text-xs text-[#9D9992]">
              Tu progreso y cinturón se guardarán automáticamente en este navegador.
            </span>
            <button
              type="submit"
              className="hover-glitch cut-corner inline-flex items-center gap-2.5 bg-[#DC2626] px-7 py-3.5 font-display text-xl font-extrabold tracking-wider text-[#F2EFE9] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FF2A3C] focus-visible:outline-2 focus-visible:outline-[#F2EFE9] cursor-pointer"
            >
              <span>ENTER MAIN HUB</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
