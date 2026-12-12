import React from 'react';
import {MODE_META, POWERUP_META} from '../constants/gameConfig';
import {GameMode, PowerUpType} from '../types/snake';

interface GuideViewProps {
  onStartPlaying: () => void;
}

export const GuideView: React.FC<GuideViewProps> = ({onStartPlaying}) => {
  const modes: GameMode[] = ['classic', 'portal', 'obstacles', 'time_attack'];
  const powerUps: PowerUpType[] = ['phase', 'slow', 'double'];

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
            Arena Guide &amp; Power-Ups
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Master combo timing, bonus fruits, and tactical power-ups to maximize every run.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartPlaying}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
        >
          Return to Arena
        </button>
      </div>

      {/* Scoring & Food */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#11192C] border border-slate-800 p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-100">Crimson Apple</h2>
            <span className="font-mono text-xs text-red-400 tabular-nums">+10 base pts</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Primary food target. Grows your snake by one segment and refreshes your active combo timer.
          </p>
        </div>

        <div className="rounded-xl bg-[#11192C] border border-slate-800 p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-100">Golden Fruit</h2>
            <span className="font-mono text-xs text-amber-400 tabular-nums">+50 base pts</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Spawns periodically for 8 seconds with a countdown ring. Collect before it vanishes for a major score surge.
          </p>
        </div>

        <div className="rounded-xl bg-[#11192C] border border-slate-800 p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-100">Combo Chain</h2>
            <span className="font-mono text-xs text-emerald-400 tabular-nums">1x to 5x</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Eat consecutive targets within 4.5 seconds to climb from 1x up to a 5x score multiplier.
          </p>
        </div>
      </div>

      {/* Power-Ups */}
      <div>
        <h2 className="font-display text-lg font-semibold text-slate-100 mb-4">
          Tactical Power-Ups
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {powerUps.map((key) => {
            const p = POWERUP_META[key];
            return (
              <div
                key={p.type}
                className="rounded-xl bg-[#11192C] border border-slate-800 p-5 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0"
                    style={{backgroundColor: p.bgTint, color: p.color, border: `1px solid ${p.color}55`}}
                  >
                    {p.shortBadge}
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-100">
                      {p.label}
                    </h3>
                    <div className="font-mono text-xs text-slate-400 tabular-nums">
                      {(p.durationMs / 1000).toFixed(0)}s duration · +25 pts
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">{p.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Game Modes */}
      <div>
        <h2 className="font-display text-lg font-semibold text-slate-100 mb-4">
          Game Modes
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {modes.map((m) => {
            const meta = MODE_META[m];
            return (
              <div
                key={m}
                className="rounded-xl bg-[#11192C] border border-slate-800 p-5 space-y-1.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-slate-100">
                    {meta.label}
                  </h3>
                  <span className="text-xs text-slate-400">{meta.wallRule}</span>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">{meta.summary}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-xl bg-[#11192C] border border-slate-800 p-5">
        <h2 className="font-display text-base font-semibold text-slate-100 mb-3">
          Controls &amp; Shortcuts
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-slate-300">
          <div>
            <span className="font-mono text-xs text-slate-400 block mb-1">Steer</span>
            <span>Arrow Keys / WASD / Swipe</span>
          </div>
          <div>
            <span className="font-mono text-xs text-slate-400 block mb-1">Pause or Resume</span>
            <span>Space / P / Esc</span>
          </div>
          <div>
            <span className="font-mono text-xs text-slate-400 block mb-1">Quick Restart</span>
            <span>R Key</span>
          </div>
          <div>
            <span className="font-mono text-xs text-slate-400 block mb-1">Turn Buffering</span>
            <span>2-step queue prevents 180° slips</span>
          </div>
        </div>
      </div>
    </section>
  );
};
