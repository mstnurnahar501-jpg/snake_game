import React, {useState} from 'react';
import {Gamepad2, Pause, Play, RotateCcw, Volume2, VolumeX} from 'lucide-react';
import {GuideView} from './components/GuideView';
import {RecordsView} from './components/RecordsView';
import {SnakeCanvas} from './components/SnakeCanvas';
import {TouchPad} from './components/TouchPad';
import {MODE_META, POWERUP_META, SKIN_THEMES, SPEED_META} from './constants/gameConfig';
import {useSnakeGame} from './hooks/useSnakeGame';
import {GameMode, SnakeSkinId, SpeedPreset} from './types/snake';

type AppTab = 'arena' | 'guide' | 'records';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('arena');

  const {
    gameState,
    mode,
    speed,
    skin,
    stats,
    hud,
    snakeRef,
    prevSnakeRef,
    directionRef,
    foodsRef,
    obstaclesRef,
    powerUpRef,
    activeEffectsRef,
    particlesRef,
    lastTickAtRef,
    currentTickMsRef,
    startGame,
    pauseGame,
    togglePause,
    queueDirection,
    setMode,
    setSpeed,
    setSkin,
    toggleSound,
    toggleTouchPad,
    clearRecords,
  } = useSnakeGame();

  const currentBest = Math.max(stats.highScores[mode] ?? 0, hud.score);
  const modes: GameMode[] = ['classic', 'portal', 'obstacles', 'time_attack'];
  const speeds: SpeedPreset[] = ['relaxed', 'standard', 'turbo'];
  const skins: SnakeSkinId[] = ['emerald', 'amber', 'cobalt', 'slate'];

  const handleTabChange = (tab: AppTab) => {
    if (tab !== 'arena' && gameState === 'PLAYING') {
      pauseGame();
    }
    setActiveTab(tab);
  };

  const handlePrimaryHeaderAction = () => {
    setActiveTab('arena');
    startGame();
  };

  const handlePlayModeFromRecords = (targetMode: GameMode) => {
    setMode(targetMode);
    setActiveTab('arena');
    startGame(targetMode, speed);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1120] text-slate-100">
      {/* Top Bar Contract: 3 zones (Wordmark — Concise Nav Links — 1 Primary Action) */}
      <header className="border-b border-slate-800/90 bg-[#0B1120]/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => handleTabChange('arena')}
            className="font-display text-xl font-bold tracking-tight text-slate-100 hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400 rounded"
          >
            Vipera
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="flex items-center gap-6 text-sm font-medium" aria-label="Primary navigation">
            <button
              type="button"
              onClick={() => handleTabChange('arena')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'arena'
                  ? 'text-slate-100 border-emerald-400'
                  : 'text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              Arena
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('guide')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'guide'
                  ? 'text-slate-100 border-emerald-400'
                  : 'text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              Power-Ups
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('records')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'records'
                  ? 'text-slate-100 border-emerald-400'
                  : 'text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              Records
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrimaryHeaderAction}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-300"
            >
              {gameState === 'PLAYING' || gameState === 'PAUSED' ? 'Restart' : 'Start Game'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {activeTab === 'guide' && (
          <GuideView onStartPlaying={() => handleTabChange('arena')} />
        )}

        {activeTab === 'records' && (
          <RecordsView
            stats={stats}
            onClearRecords={clearRecords}
            onPlayMode={handlePlayModeFromRecords}
          />
        )}

        {activeTab === 'arena' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 lg:py-7">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
              {/* Left Column: Arena Focal Anchor */}
              <div className="flex flex-col items-center w-full">
                {/* Unobtrusive Top HUD Strip */}
                <div className="w-full max-w-[600px] mb-3 rounded-xl bg-[#11192C] border border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-5 sm:gap-6">
                    <div>
                      <div className="text-[11px] font-medium text-slate-400">Score</div>
                      <div className="font-mono text-xl font-bold text-slate-100 tabular-nums leading-tight">
                        {hud.score}
                      </div>
                    </div>

                    <div className="h-7 w-px bg-slate-800" aria-hidden="true" />

                    <div>
                      <div className="text-[11px] font-medium text-slate-400">Best</div>
                      <div className="font-mono text-xl font-bold text-emerald-400 tabular-nums leading-tight">
                        {currentBest}
                      </div>
                    </div>

                    <div className="h-7 w-px bg-slate-800" aria-hidden="true" />

                    <div>
                      <div className="text-[11px] font-medium text-slate-400">Length</div>
                      <div className="font-mono text-base font-semibold text-slate-200 tabular-nums leading-tight">
                        {hud.length}
                      </div>
                    </div>

                    <div className="hidden sm:block h-7 w-px bg-slate-800" aria-hidden="true" />

                    <div className="hidden sm:block min-w-[64px]">
                      <div className="text-[11px] font-medium text-slate-400">Combo</div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono text-base font-semibold tabular-nums leading-tight ${
                            hud.combo > 1 ? 'text-amber-400' : 'text-slate-400'
                          }`}
                        >
                          {hud.combo}x
                        </span>
                        {hud.combo > 1 && (
                          <span className="w-10 h-1.5 rounded-full bg-slate-800 overflow-hidden inline-block">
                            <span
                              className="block h-full bg-amber-400 transition-[width] duration-75"
                              style={{width: `${Math.round(hud.comboProgress * 100)}%`}}
                            />
                          </span>
                        )}
                      </div>
                    </div>

                    {mode === 'time_attack' && (
                      <>
                        <div className="h-7 w-px bg-slate-800" aria-hidden="true" />
                        <div>
                          <div className="text-[11px] font-medium text-slate-400">Clock</div>
                          <div
                            className={`font-mono text-base font-bold tabular-nums leading-tight ${
                              hud.timeRemainingMs <= 15000 ? 'text-red-400' : 'text-sky-400'
                            }`}
                          >
                            {(hud.timeRemainingMs / 1000).toFixed(1)}s
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Utility Controls */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
                      <button
                        type="button"
                        onClick={togglePause}
                        className="w-10 h-10 rounded-lg border border-slate-800 bg-slate-900/70 text-slate-200 hover:bg-slate-800 hover:border-slate-700 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400"
                        aria-label={gameState === 'PAUSED' ? 'Resume game' : 'Pause game'}
                        title={gameState === 'PAUSED' ? 'Resume (Space)' : 'Pause (Space)'}
                      >
                        {gameState === 'PAUSED' ? (
                          <Play className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Pause className="w-4 h-4" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={toggleSound}
                      className="w-10 h-10 rounded-lg border border-slate-800 bg-slate-900/70 text-slate-300 hover:bg-slate-800 hover:border-slate-700 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400"
                      aria-label={stats.soundEnabled ? 'Mute sound' : 'Enable sound'}
                      title={stats.soundEnabled ? 'Sound On' : 'Sound Muted'}
                    >
                      {stats.soundEnabled ? (
                        <Volume2 className="w-4 h-4 text-slate-200" />
                      ) : (
                        <VolumeX className="w-4 h-4 text-slate-500" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={toggleTouchPad}
                      className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        stats.showTouchPad
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                          : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:bg-slate-800 hover:border-slate-700'
                      }`}
                      aria-label="Toggle on-screen directional pad"
                      title="Toggle D-Pad"
                    >
                      <Gamepad2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Square Arena Canvas Container */}
                <div className="relative w-full max-w-[600px] aspect-square rounded-xl bg-[#0D1424] border border-slate-800 p-2 shadow-xl shadow-black/30">
                  <SnakeCanvas
                    gameState={gameState}
                    mode={mode}
                    skinId={skin}
                    snakeRef={snakeRef}
                    prevSnakeRef={prevSnakeRef}
                    directionRef={directionRef}
                    foodsRef={foodsRef}
                    obstaclesRef={obstaclesRef}
                    powerUpRef={powerUpRef}
                    activeEffectsRef={activeEffectsRef}
                    particlesRef={particlesRef}
                    lastTickAtRef={lastTickAtRef}
                    currentTickMsRef={currentTickMsRef}
                    onSwipeDirection={queueDirection}
                  />

                  {/* Title Menu Overlay */}
                  {gameState === 'TITLE_MENU' && (
                    <div className="absolute inset-2 rounded-lg bg-[#0B1120]/82 backdrop-blur-[3px] flex items-center justify-center p-6">
                      <div className="w-full max-w-sm rounded-xl bg-[#11192C] border border-slate-700/80 p-6 text-center space-y-5 shadow-2xl">
                        <div className="space-y-1.5">
                          <div className="text-xs font-medium text-emerald-400">
                            {MODE_META[mode].label} · {SPEED_META[speed].label}
                          </div>
                          <h1 className="font-display text-2xl font-bold text-slate-100 tracking-tight">
                            Ready to Enter the Grid
                          </h1>
                          <p className="text-sm text-slate-400 leading-relaxed">
                            {MODE_META[mode].summary}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0D1424] border border-slate-800">
                            {speeds.map((s) => {
                              const active = speed === s;
                              return (
                                <button
                                  key={s}
                                  type="button"
                                  onClick={() => setSpeed(s)}
                                  className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                                    active
                                      ? 'bg-slate-800 text-slate-100 shadow-sm'
                                      : 'text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  {SPEED_META[s].label}
                                </button>
                              );
                            })}
                          </div>
                          <div className="flex items-center justify-center gap-4 text-xs text-slate-400 pt-1">
                            <span>Move: Arrows / WASD</span>
                            <span aria-hidden="true">·</span>
                            <span>Pause: Space</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => startGame()}
                          className="w-full py-2.5 px-5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors focus-visible:outline-2 focus-visible:outline-emerald-300"
                        >
                          Start Game
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Paused Overlay */}
                  {gameState === 'PAUSED' && (
                    <div className="absolute inset-2 rounded-lg bg-[#0B1120]/80 backdrop-blur-[3px] flex items-center justify-center p-6">
                      <div className="w-full max-w-xs rounded-xl bg-[#11192C] border border-slate-700/80 p-6 text-center space-y-5 shadow-2xl">
                        <div className="space-y-1">
                          <h2 className="font-display text-2xl font-bold text-slate-100">
                            Game Paused
                          </h2>
                          <p className="text-xs text-slate-400">
                            Score {hud.score} · Length {hud.length}
                          </p>
                        </div>
                        <div className="flex flex-col gap-2.5">
                          <button
                            type="button"
                            onClick={togglePause}
                            className="w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors"
                          >
                            Resume Game
                          </button>
                          <button
                            type="button"
                            onClick={() => startGame()}
                            className="w-full py-2.5 px-4 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 text-sm font-medium transition-colors"
                          >
                            Restart Run
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Game Over Overlay */}
                  {gameState === 'GAME_OVER' && (
                    <div className="absolute inset-2 rounded-lg bg-[#0B1120]/85 backdrop-blur-[3px] flex items-center justify-center p-6">
                      <div className="w-full max-w-sm rounded-xl bg-[#11192C] border border-slate-700/80 p-6 text-center space-y-5 shadow-2xl">
                        <div className="space-y-1">
                          <div className="text-xs font-medium text-slate-400">
                            {hud.deathReason}
                          </div>
                          <h2 className="font-display text-2xl font-bold text-slate-100">
                            Run Complete
                          </h2>
                          {hud.isNewBest && (
                            <div className="text-xs font-semibold text-amber-400">
                              New Personal Best in {MODE_META[mode].label}
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-3 gap-3 border-y border-slate-800 py-4">
                          <div>
                            <div className="text-[11px] text-slate-400">Final Score</div>
                            <div className="mt-1 font-mono text-xl font-bold text-emerald-400 tabular-nums">
                              {hud.score}
                            </div>
                          </div>
                          <div>
                            <div className="text-[11px] text-slate-400">Length</div>
                            <div className="mt-1 font-mono text-xl font-bold text-slate-100 tabular-nums">
                              {hud.length}
                            </div>
                          </div>
                          <div>
                            <div className="text-[11px] text-slate-400">Peak Combo</div>
                            <div className="mt-1 font-mono text-xl font-bold text-amber-400 tabular-nums">
                              {hud.lastRunBestCombo}x
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => startGame()}
                            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap"
                          >
                            <RotateCcw className="w-4 h-4" />
                            <span>Play Again</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Optional On-Screen Directional Pad */}
                {stats.showTouchPad && (
                  <TouchPad
                    onDirection={queueDirection}
                    disabled={gameState !== 'PLAYING'}
                  />
                )}
              </div>

              {/* Right Column: Tactical Setup, Active Effects & Controls */}
              <aside className="w-full rounded-xl bg-[#11192C] border border-slate-800 p-5 space-y-6">
                {/* Active Power-Up Meters (Live during play) */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-display text-sm font-semibold text-slate-100">
                      Active Power-Ups
                    </h2>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {hud.speedMultiplier.toFixed(1)}x pace
                    </span>
                  </div>

                  {hud.activeEffects.length === 0 ? (
                    <div className="rounded-lg border border-slate-800/80 bg-[#0D1424] px-3.5 py-3 text-xs text-slate-400">
                      Collect glowing orbs on the grid for Phase Shield, Chrono Slow, or 2x Score.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {hud.activeEffects.map((eff) => {
                        const meta = POWERUP_META[eff.type];
                        const pct = Math.max(0, Math.min(100, (eff.remainingMs / eff.durationMs) * 100));
                        return (
                          <div
                            key={eff.type}
                            className="rounded-lg border border-slate-800 bg-[#0D1424] p-3 space-y-2"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-slate-100">{meta.label}</span>
                              <span className="font-mono text-slate-300 tabular-nums">
                                {(eff.remainingMs / 1000).toFixed(1)}s
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                              <div
                                className="h-full transition-[width] duration-75"
                                style={{width: `${pct}%`, backgroundColor: meta.color}}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="h-px bg-slate-800" />

                {/* Game Mode Selector */}
                <div>
                  <h2 className="font-display text-sm font-semibold text-slate-100 mb-3">
                    Game Mode
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    {modes.map((m) => {
                      const meta = MODE_META[m];
                      const active = mode === m;
                      const best = stats.highScores[m] ?? 0;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMode(m)}
                          className={`text-left rounded-lg border px-3 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                            active
                              ? 'border-emerald-500/60 bg-emerald-500/12 text-slate-100'
                              : 'border-slate-800 bg-[#0D1424] text-slate-300 hover:border-slate-700 hover:bg-slate-800/40'
                          }`}
                        >
                          <div className="text-xs font-semibold truncate">{meta.label}</div>
                          <div className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                            Best {best}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Speed Selector */}
                <div>
                  <h2 className="font-display text-sm font-semibold text-slate-100 mb-2.5">
                    Starting Pace
                  </h2>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0D1424] border border-slate-800">
                    {speeds.map((s) => {
                      const active = speed === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSpeed(s)}
                          className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-slate-800 text-slate-100 shadow-sm'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {SPEED_META[s].label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    {SPEED_META[speed].description}
                  </p>
                </div>

                {/* Snake Skin Selector */}
                <div>
                  <h2 className="font-display text-sm font-semibold text-slate-100 mb-2.5">
                    Serpent Finish
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    {skins.map((s) => {
                      const theme = SKIN_THEMES[s];
                      const active = skin === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSkin(s)}
                          className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                            active
                              ? 'border-emerald-500/60 bg-emerald-500/10 text-slate-100'
                              : 'border-slate-800 bg-[#0D1424] text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-sm shrink-0"
                            style={{
                              background: `linear-gradient(135deg, ${theme.headColor}, ${theme.bodyEnd})`,
                            }}
                          />
                          <span className="truncate">{theme.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="h-px bg-slate-800" />

                {/* Compact Keyboard Legend */}
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Arrows / WASD · Steer</span>
                  <span>Space · Pause</span>
                  <span>R · Reset</span>
                </div>
              </aside>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
