import { Compass, Heart, House, Sparkles } from 'lucide-react';

const tabs = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'matches', label: 'Matches', icon: Heart },
];

function MatchBadge({ count }) {
  if (!count) return null;
  return (
    <span className="ml-1 inline-flex min-w-4 items-center justify-center rounded-full bg-brand-500 px-1.5 text-[10px] font-bold leading-4 text-white">
      {count > 9 ? '9+' : count}
    </span>
  );
}

export default function Navbar({ activeTab, onChange, matchCount = 0 }) {
  return (
    <>
      {/* Desktop: top navigation */}
      <header className="sticky top-0 z-30 hidden border-b border-slate-200/70 bg-white/85 backdrop-blur-xl md:block">
        <div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-6">
          <button
            type="button"
            onClick={() => onChange('home')}
            className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-800"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-md shadow-brand-500/30">
              <Sparkles size={19} />
            </span>
            Coy<span className="text-brand-500">Discover</span>
          </button>

          <nav aria-label="Main navigation" className="flex items-center gap-1 rounded-full bg-slate-100 p-1">
            {tabs.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChange(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-white text-brand-500 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon size={17} strokeWidth={active ? 2.5 : 2} />
                  {label}
                  {id === 'matches' && <MatchBadge count={matchCount} />}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile: bottom navigation */}
      <nav
        aria-label="Main navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChange(id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-w-20 flex-col items-center gap-1 rounded-2xl px-4 py-2 text-[11px] font-semibold transition ${
                  active ? 'bg-brand-50 text-brand-500' : 'text-slate-400'
                }`}
              >
                <Icon size={21} strokeWidth={active ? 2.5 : 2} />
                <span className="inline-flex items-center">
                  {label}
                  {id === 'matches' && <MatchBadge count={matchCount} />}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
