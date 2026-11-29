import { useState } from 'react';
import Navbar from './components/Navbar';
import { useAppData } from './hooks/useAppData';
import Discover from './pages/Discover';
import Home from './pages/Home';
import Matches from './pages/Matches';

export default function App() {
  const [activeTab, setActiveTab] = useState('discover');
  const appData = useAppData();

  return (
    <div className="min-h-screen">
      <Navbar
        activeTab={activeTab}
        onChange={setActiveTab}
        matchCount={appData.matches.length}
      />

      <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-8 md:px-6 md:pb-14 md:pt-10">
        {activeTab === 'home' && <Home />}
        {activeTab === 'discover' && (
          <Discover data={appData} onNavigate={setActiveTab} />
        )}
        {activeTab === 'matches' && (
          <Matches matches={appData.matches} onNavigate={setActiveTab} />
        )}
      </main>
    </div>
  );
}
