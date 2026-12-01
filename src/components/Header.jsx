import { Sparkles, Sun, Moon, Database } from 'lucide-react';
import { Switch } from './ui/switch';
import { useThemeStore } from '../store/useThemeStore';
import { useLaundryStore } from '../store/useLaundryStore';

export function Header() {
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const storageEngine = useLaundryStore((s) => s.storageEngine);
  const isDark = theme === 'dark';

  const engineLabel =
    storageEngine === 'sqlite'
      ? 'SQLite'
      : storageEngine === 'indexeddb'
        ? 'IndexedDB'
        : 'In-Memory';

  return (
    <header className="sticky top-0 z-30 pt-safe border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-sm shadow-sky-500/30">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                LaundryPro
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                <Database className="h-2.5 w-2.5 text-sky-500" />
                {engineLabel}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
              Enterprise Offline POS
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-100/70 px-2.5 py-1.5 dark:border-zinc-800 dark:bg-zinc-900">
          <Sun
            className={`h-3.5 w-3.5 transition-colors ${
              !isDark ? 'text-amber-500' : 'text-zinc-500'
            }`}
          />
          <Switch
            checked={isDark}
            onCheckedChange={toggleTheme}
            aria-label="Toggle Dark Mode"
          />
          <Moon
            className={`h-3.5 w-3.5 transition-colors ${
              isDark ? 'text-sky-400' : 'text-slate-400'
            }`}
          />
        </div>
      </div>
    </header>
  );
}
