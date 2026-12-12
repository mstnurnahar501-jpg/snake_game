import React, {useState} from 'react';
import {Trash2} from 'lucide-react';
import {MODE_META, SPEED_META} from '../constants/gameConfig';
import {GameMode, PlayerStats} from '../types/snake';

interface RecordsViewProps {
  stats: PlayerStats;
  onClearRecords: () => void;
  onPlayMode: (mode: GameMode) => void;
}

export const RecordsView: React.FC<RecordsViewProps> = ({
  stats,
  onClearRecords,
  onPlayMode,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);
  const modes: GameMode[] = ['classic', 'portal', 'obstacles', 'time_attack'];

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
            Personal Records
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Saved locally on this device across all four game modes.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {confirmClear ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Reset all scores?</span>
              <button
                type="button"
                onClick={() => {
                  onClearRecords();
                  setConfirmClear(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-500/20 text-red-300 border border-red-500/40 hover:bg-red-500/30 transition-colors whitespace-nowrap"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={stats.gamesPlayed === 0}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60 transition-colors disabled:opacity-40 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>
      </div>

      {/* Lifetime Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#11192C] border border-slate-800 p-5">
          <div className="text-xs font-medium text-slate-400">Games Played</div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-100 tabular-nums">
            {stats.gamesPlayed}
          </div>
        </div>
        <div className="rounded-xl bg-[#11192C] border border-slate-800 p-5">
          <div className="text-xs font-medium text-slate-400">Total Food Eaten</div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-100 tabular-nums">
            {stats.totalApples}
          </div>
        </div>
        <div className="rounded-xl bg-[#11192C] border border-slate-800 p-5">
          <div className="text-xs font-medium text-slate-400">Longest Snake</div>
          <div className="mt-2 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
            {stats.longestSnake}
          </div>
        </div>
        <div className="rounded-xl bg-[#11192C] border border-slate-800 p-5">
          <div className="text-xs font-medium text-slate-400">Peak Combo</div>
          <div className="mt-2 font-mono text-2xl font-bold text-amber-400 tabular-nums">
            {stats.bestCombo}x
          </div>
        </div>
      </div>

      {/* Mode High Scores */}
      <div>
        <h2 className="font-display text-lg font-semibold text-slate-100 mb-4">
          High Scores by Mode
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {modes.map((m) => {
            const meta = MODE_META[m];
            const best = stats.highScores[m] ?? 0;
            return (
              <div
                key={m}
                className="rounded-xl bg-[#11192C] border border-slate-800 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-slate-100">
                      {meta.label}
                    </h3>
                    <span className="text-xs text-slate-500">{meta.wallRule}</span>
                  </div>
                  <div className="mt-3 font-mono text-3xl font-bold text-slate-100 tabular-nums">
                    {best}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onPlayMode(m)}
                  className="w-full py-2 px-3 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:border-slate-600 transition-colors whitespace-nowrap"
                >
                  Play {meta.label}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Runs Table */}
      <div>
        <h2 className="font-display text-lg font-semibold text-slate-100 mb-4">
          Recent Runs
        </h2>
        {stats.recentRuns.length === 0 ? (
          <div className="rounded-xl bg-[#11192C] border border-slate-800 p-8 text-center text-sm text-slate-400">
            No completed runs yet. Start a game in the Arena to record your first score.
          </div>
        ) : (
          <div className="rounded-xl bg-[#11192C] border border-slate-800 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4">Pace</th>
                  <th className="py-3 px-4 text-right">Score</th>
                  <th className="py-3 px-4 text-right">Length</th>
                  <th className="py-3 px-4 text-right">Peak Combo</th>
                  <th className="py-3 px-4 text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {stats.recentRuns.map((run) => (
                  <tr key={run.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-medium text-slate-200 whitespace-nowrap">
                      {MODE_META[run.mode]?.label ?? run.mode}
                    </td>
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                      {SPEED_META[run.speed]?.label ?? run.speed}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-400 tabular-nums">
                      {run.score}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-300 tabular-nums">
                      {run.length}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-amber-400 tabular-nums">
                      {run.bestCombo}x
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-400 tabular-nums">
                      {run.durationSec}s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
