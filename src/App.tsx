import { useCallback, useEffect, useState } from 'react';
import { Award, X } from 'lucide-react';
import { BeltProgressionScreen } from './components/BeltProgressionScreen';
import { CharacterProfileScreen } from './components/CharacterProfileScreen';
import { CharacterSelectScreen } from './components/CharacterSelectScreen';
import { DojoWorldScreen } from './components/DojoWorldScreen';
import { GameTopHud } from './components/GameTopHud';
import { GrapplingArenaScreen } from './components/GrapplingArenaScreen';
import { MainHubScreen } from './components/MainHubScreen';
import { StartScreen } from './components/StartScreen';
import { TrainingModeScreen, type TrainingCompletion } from './components/TrainingModeScreen';
import {
  ACHIEVEMENTS,
  CHARACTERS,
  evaluateNewAchievements,
  getBeltForXp,
  getStartingXpForBelt,
} from './data/gameData';
import type { BeltId, GameScreen, GiColor, PlayerProgress } from './types/game';
import { soundFx } from './utils/soundFx';

const SAVE_STORAGE_KEY = 'dojo_wars_player_save_v1';

function loadSavedPlayer(): PlayerProgress | null {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlayerProgress;
    if (parsed && typeof parsed.playerName === 'string' && typeof parsed.xp === 'number') {
      return parsed;
    }
  } catch {
    // Ignore invalid storage data
  }
  return null;
}

export default function App() {
  const [player, setPlayer] = useState<PlayerProgress | null>(() => loadSavedPlayer());
  const [screen, setScreen] = useState<GameScreen>('START');
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState<{ title: string; detail: string } | null>(null);
  const [isEditingExisting, setIsEditingExisting] = useState(false);

  // Persist player progress automatically to localStorage
  useEffect(() => {
    try {
      if (player) {
        window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(player));
      } else {
        window.localStorage.removeItem(SAVE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [player]);

  // Auto-dismiss promotion/achievement toast after 4.5s
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const navigate = useCallback((nextScreen: GameScreen) => {
    soundFx.playSelect();
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundFx.muted = nextMuted;
    if (!nextMuted) soundFx.playSelect();
  };

  const applyProgressUpdate = useCallback(
    (updater: (prev: PlayerProgress) => PlayerProgress) => {
      setPlayer((prev) => {
        if (!prev) return prev;
        const prevBeltId = getBeltForXp(prev.xp).belt.id;
        const prevAchievements = new Set(prev.unlockedAchievements);

        const updated = updater(prev);
        const evaluatedAchievements = evaluateNewAchievements(updated);

        // Award XP bonus for any newly unlocked achievements
        const newlyUnlocked = evaluatedAchievements.filter((id) => !prevAchievements.has(id));
        const bonusXp = newlyUnlocked.reduce((sum, id) => {
          const def = ACHIEVEMENTS.find((a) => a.id === id);
          return sum + (def ? def.xpBonus : 0);
        }, 0);

        const finalPlayer: PlayerProgress = {
          ...updated,
          xp: updated.xp + bonusXp,
          unlockedAchievements: evaluatedAchievements,
        };

        const newBelt = getBeltForXp(finalPlayer.xp).belt;
        if (newBelt.id !== prevBeltId) {
          setToast({
            title: `¡ASCENSO DE CINTURÓN: ${newBelt.name.toUpperCase()}!`,
            detail: `${newBelt.spanishName} desbloqueado (${finalPlayer.xp.toLocaleString('es-ES')} XP).`,
          });
        } else if (newlyUnlocked.length > 0) {
          const firstAch = ACHIEVEMENTS.find((a) => a.id === newlyUnlocked[0]);
          if (firstAch) {
            setToast({
              title: `LOGRO DESBLOQUEADO: ${firstAch.title}`,
              detail: `+${firstAch.xpBonus} XP añadidos a tu progresión.`,
            });
          }
        }

        return finalPlayer;
      });
    },
    []
  );

  const handleConfirmCharacter = (payload: {
    playerName: string;
    characterId: string;
    giColor: GiColor;
    startingBeltId: BeltId;
  }) => {
    soundFx.playConfirm();
    const archetype = CHARACTERS.find((c) => c.id === payload.characterId) ?? CHARACTERS[0];
    const startXp = getStartingXpForBelt(payload.startingBeltId);

    if (isEditingExisting && player) {
      const mergedTechniques = Array.from(
        new Set([...archetype.starterTechniques, ...player.learnedTechniques])
      );
      const updated: PlayerProgress = {
        ...player,
        playerName: payload.playerName,
        characterId: payload.characterId,
        giColor: payload.giColor,
        xp: Math.max(player.xp, startXp),
        learnedTechniques: mergedTechniques,
      };
      updated.unlockedAchievements = evaluateNewAchievements(updated);
      setPlayer(updated);
      setIsEditingExisting(false);
    } else {
      const freshPlayer: PlayerProgress = {
        playerName: payload.playerName,
        characterId: payload.characterId,
        giColor: payload.giColor,
        xp: startXp,
        wins: 0,
        losses: 0,
        submissions: 0,
        winStreak: 0,
        bestStreak: 0,
        defeatedRivals: [],
        completedDrills: {},
        learnedTechniques: [...archetype.starterTechniques],
        unlockedAchievements: [],
        statBonuses: {
          strength: 0,
          technique: 0,
          defense: 0,
          agility: 0,
          grappling: 0,
        },
        trialBooked: false,
        createdAt: new Date().toISOString(),
      };
      freshPlayer.unlockedAchievements = evaluateNewAchievements(freshPlayer);
      setPlayer(freshPlayer);
    }

    setScreen('MAIN_HUB');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMatchComplete = useCallback(
    (outcome: {
      won: boolean;
      bySubmission: boolean;
      rivalId: string;
      xpEarned: number;
    }) => {
      applyProgressUpdate((prev) => {
        const nextStreak = outcome.won ? prev.winStreak + 1 : 0;
        const defeated = outcome.won
          ? Array.from(new Set([...prev.defeatedRivals, outcome.rivalId]))
          : prev.defeatedRivals;
        return {
          ...prev,
          xp: prev.xp + outcome.xpEarned,
          wins: prev.wins + (outcome.won ? 1 : 0),
          losses: prev.losses + (outcome.won ? 0 : 1),
          submissions: prev.submissions + (outcome.won && outcome.bySubmission ? 1 : 0),
          winStreak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          defeatedRivals: defeated,
        };
      });
    },
    [applyProgressUpdate]
  );

  const handleCompleteDrill = useCallback(
    (result: TrainingCompletion) => {
      applyProgressUpdate((prev) => ({
        ...prev,
        xp: prev.xp + result.xpEarned,
        completedDrills: {
          ...prev.completedDrills,
          [result.drillId]: (prev.completedDrills[result.drillId] ?? 0) + 1,
        },
        learnedTechniques: Array.from(
          new Set([...prev.learnedTechniques, result.techniqueUnlocked])
        ),
        statBonuses: {
          strength: Math.min(20, prev.statBonuses.strength + (result.statDelta.strength ?? 0)),
          technique: Math.min(20, prev.statBonuses.technique + (result.statDelta.technique ?? 0)),
          defense: Math.min(20, prev.statBonuses.defense + (result.statDelta.defense ?? 0)),
          agility: Math.min(20, prev.statBonuses.agility + (result.statDelta.agility ?? 0)),
          grappling: Math.min(20, prev.statBonuses.grappling + (result.statDelta.grappling ?? 0)),
        },
      }));
    },
    [applyProgressUpdate]
  );

  const handleTrialBooked = useCallback(() => {
    applyProgressUpdate((prev) => ({
      ...prev,
      trialBooked: true,
    }));
  }, [applyProgressUpdate]);

  const handleResetProgress = () => {
    soundFx.playHit();
    setPlayer(null);
    setIsEditingExisting(false);
    setScreen('CHARACTER_SELECT');
  };

  const currentBeltForEdit: BeltId = player ? getBeltForXp(player.xp).belt.id : 'white';

  return (
    <div className="washi-grain min-h-screen bg-[#08080A] text-[#F2EFE9]">
      {/* Persistent Top Arcade HUD on all screens except Title Screen */}
      {screen !== 'START' && (
        <GameTopHud
          screen={screen}
          player={player}
          muted={muted}
          onToggleMute={handleToggleMute}
          onNavigate={navigate}
        />
      )}

      {/* Achievement / Belt Promotion Arcade Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-panel-reveal fixed right-4 bottom-5 z-50 flex max-w-md items-start gap-3 border border-[#FF2A3C] bg-[#140D10]/95 p-4 shadow-2xl backdrop-blur-md"
        >
          <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#FF2A3C]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="font-display text-lg font-extrabold leading-tight text-[#F2EFE9]">
              {toast.title}
            </div>
            <div className="mt-0.5 text-xs text-[#C9C5BE]">{toast.detail}</div>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Cerrar aviso"
            className="text-[#9D9992] hover:text-[#F2EFE9] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Active Game Screen */}
      <main>
        {screen === 'START' && (
          <StartScreen
            savedPlayer={player}
            onStartGame={() => {
              soundFx.playConfirm();
              setIsEditingExisting(false);
              setScreen(player ? 'MAIN_HUB' : 'CHARACTER_SELECT');
            }}
            onNewCharacter={() => {
              soundFx.playSelect();
              setIsEditingExisting(false);
              setScreen('CHARACTER_SELECT');
            }}
            onAboutDojo={() => navigate('DOJO')}
          />
        )}

        {screen === 'CHARACTER_SELECT' && (
          <CharacterSelectScreen
            initialName={isEditingExisting && player ? player.playerName : ''}
            initialCharacterId={
              isEditingExisting && player ? player.characterId : CHARACTERS[0].id
            }
            initialGiColor={isEditingExisting && player ? player.giColor : 'black'}
            initialBeltId={isEditingExisting ? currentBeltForEdit : 'white'}
            onConfirmCharacter={handleConfirmCharacter}
          />
        )}

        {screen === 'MAIN_HUB' && player && (
          <MainHubScreen player={player} onNavigate={navigate} />
        )}

        {(screen === 'MINI_GAMES' || screen === 'FIGHT_MODE') && player && (
          <GrapplingArenaScreen
            key={screen}
            mode={screen}
            player={player}
            onMatchComplete={handleMatchComplete}
            onBackToHub={() => navigate('MAIN_HUB')}
          />
        )}

        {screen === 'TRAINING_MODE' && player && (
          <TrainingModeScreen player={player} onCompleteDrill={handleCompleteDrill} />
        )}

        {screen === 'BELT_PROGRESSION' && player && (
          <BeltProgressionScreen player={player} onNavigate={navigate} />
        )}

        {screen === 'CHARACTER_PROFILE' && player && (
          <CharacterProfileScreen
            player={player}
            onEditCharacter={() => {
              setIsEditingExisting(true);
              navigate('CHARACTER_SELECT');
            }}
            onResetProgress={handleResetProgress}
          />
        )}

        {screen === 'DOJO' && (
          <DojoWorldScreen
            defaultPlayerName={player?.playerName ?? ''}
            onTrialBooked={player ? handleTrialBooked : undefined}
          />
        )}
      </main>
    </div>
  );
}
