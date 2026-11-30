import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import DemoUserSelector from './components/DemoUserSelector';
import { useAppData } from './hooks/useAppData';
import Discover from './pages/Discover';
import Home from './pages/Home';
import Matches from './pages/Matches';

export default function App() {
  const [activeTab, setActiveTab] = useState('discover');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const appData = useAppData();
  const { refreshMatches } = appData;

  useEffect(() => {
    if (activeTab === 'matches') refreshMatches();
  }, [activeTab, refreshMatches]);

  return (
    <div className="min-h-screen">
      <Navbar
        activeTab={activeTab}
        onChange={setActiveTab}
        matchCount={appData.matches.length}
      />

      {appData.demoUsers.length > 0 && (
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-end gap-2 px-4 pt-4 md:px-6">
          <DemoUserSelector
            users={appData.demoUsers}
            selectedUserId={appData.selectedUserId}
            currentUser={appData.currentUser}
            disabled={appData.isSwitchingUser || appData.isSwiping || appData.isResetting}
            onChange={appData.switchDemoUser}
          />
          <button
            type="button"
            disabled={
              appData.isSwitchingUser || appData.isSwiping || appData.isResetting
            }
            onClick={() => setResetConfirmOpen(true)}
            className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Reset Demo Data
          </button>
          {appData.demoUserError && (
            <span role="status" className="text-xs font-semibold text-rose-500">
              {appData.demoUserError}
            </span>
          )}
        </div>
      )}

      <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-8 md:px-6 md:pb-14 md:pt-10">
        {activeTab === 'home' && <Home />}
        {activeTab === 'discover' && (
          <Discover data={appData} onNavigate={setActiveTab} />
        )}
        {activeTab === 'matches' && (
          <Matches
            matches={appData.matches}
            status={appData.matchesStatus}
            error={appData.matchesError}
            onRetry={refreshMatches}
            onNavigate={setActiveTab}
          />
        )}
      </main>

      {resetConfirmOpen && appData.demoUsers.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
          role="presentation"
          onClick={() => !appData.isResetting && setResetConfirmOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-demo-title"
            aria-describedby="reset-demo-description"
            className="w-full max-w-md rounded-[1.5rem] bg-white p-6 shadow-2xl ring-1 ring-slate-200"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && !appData.isResetting) {
                setResetConfirmOpen(false);
              }
            }}
          >
            <h2 id="reset-demo-title" className="text-xl font-extrabold tracking-tight text-slate-800">
              Reset Demo Data?
            </h2>
            <p id="reset-demo-description" className="mt-3 text-sm leading-relaxed text-slate-500">
              This permanently removes{' '}
              <span className="font-bold text-slate-700">
                {appData.currentUser?.name ?? 'the selected user'}
              </span>
              ’s outgoing swipes and matches involving them in the demo database. No users are deleted, no
              other users’ independent swipes are cleared, and the Docker database volume is not reset.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={appData.isResetting}
                onClick={() => setResetConfirmOpen(false)}
                className="rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={appData.isResetting}
                onClick={() => {
                  setResetConfirmOpen(false);
                  void appData.resetDemoData();
                }}
                className="rounded-2xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition hover:bg-rose-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Reset Demo Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
