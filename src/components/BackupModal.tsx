import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Check, Copy, Download, RotateCcw, Upload, X } from 'lucide-react';
import type { DailyGame } from '../types/game';
import { exportBackup, parseBackup } from '../utils/storage';

interface BackupModalProps {
  games: DailyGame[];
  completedCount: number;
  onImport: (games: DailyGame[], mode: 'merge' | 'replace') => void;
  onResetToday: () => void;
  onRestoreStarter: () => void;
  onNotify: (message: string) => void;
  onClose: () => void;
}

export function BackupModal({
  games,
  completedCount,
  onImport,
  onResetToday,
  onRestoreStarter,
  onNotify,
  onClose,
}: BackupModalProps) {
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleCopy = async () => {
    const json = exportBackup(games);
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      onNotify('Copied game list JSON to clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setImportText(json);
      onNotify('Backup JSON placed in the box below');
    }
  };

  const handleDownload = () => {
    const json = exportBackup(games);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'daily-games-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded daily-games-backup.json');
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImportText(String(reader.result ?? ''));
      setImportError(null);
    };
    reader.readAsText(file);
  };

  const runImport = (mode: 'merge' | 'replace') => {
    const result = parseBackup(importText);
    if (!result.ok) {
      setImportError(result.error);
      return;
    }
    onImport(result.games, mode);
    onNotify(
      mode === 'replace'
        ? `Replaced list with ${result.games.length} games`
        : `Merged ${result.games.length} games into your list`,
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4 dark:border-zinc-800">
          <h2 id="backup-modal-title" className="text-lg font-bold text-stone-900 dark:text-zinc-50">
            Backup &amp; Reset
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto px-6 py-5">
          {/* Export Section */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-bold text-stone-900 dark:text-zinc-100">
              Export Your Games ({games.length})
            </h3>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Copy or download your game list so you can easily move it to another browser or device.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 shadow-2xs transition hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy JSON'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 shadow-2xs transition hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download .json</span>
              </button>
            </div>
          </section>

          {/* Import Section */}
          <section className="space-y-2.5 border-t border-stone-100 pt-5 dark:border-zinc-800">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-stone-900 dark:text-zinc-100">Import Backup</h3>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Load .json file</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <textarea
              value={importText}
              onChange={(e) => {
                setImportText(e.target.value);
                setImportError(null);
              }}
              rows={4}
              placeholder='Paste exported JSON here...'
              className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 font-mono text-xs text-stone-800 placeholder:text-stone-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:placeholder:text-zinc-500"
            />

            {importError && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{importError}</p>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => runImport('merge')}
                disabled={!importText.trim()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500"
              >
                <span>Merge New Games</span>
              </button>
              <button
                type="button"
                onClick={() => runImport('replace')}
                disabled={!importText.trim()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <span>Replace Entire List</span>
              </button>
            </div>
          </section>

          {/* Reset Controls */}
          <section className="space-y-3 border-t border-stone-100 pt-5 dark:border-zinc-800">
            <h3 className="text-sm font-bold text-stone-900 dark:text-zinc-100">Quick Resets</h3>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetToday();
                  onNotify("Cleared today's checkmarks");
                  onClose();
                }}
                disabled={completedCount === 0}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Today&apos;s Progress</span>
              </button>

              {!confirmRestore ? (
                <button
                  type="button"
                  onClick={() => setConfirmRestore(true)}
                  className="cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                >
                  Restore Default Starter Games
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onRestoreStarter();
                      onNotify('Restored default starter games');
                      onClose();
                    }}
                    className="cursor-pointer rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-500"
                  >
                    Confirm Reset List
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRestore(false)}
                    className="cursor-pointer rounded-xl px-2.5 py-2 text-xs font-semibold text-stone-500 hover:text-stone-800 dark:text-zinc-400"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
