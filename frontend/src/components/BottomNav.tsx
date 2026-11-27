import { Compass, Home } from 'lucide-react';
import type { NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export default function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav className="bottom-nav-wrap" aria-label="Primary">
      <div className="bottom-nav-glass">
        <div
          className={`bottom-nav-indicator ${activeTab === 'discover' ? 'is-discover' : ''}`}
          aria-hidden="true"
        />

        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'home' ? 'is-active' : ''}`}
          onClick={() => onSelectTab('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
        >
          <Home size={19} className="bottom-nav-icon" strokeWidth={2.3} />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'discover' ? 'is-active' : ''}`}
          onClick={() => onSelectTab('discover')}
          aria-current={activeTab === 'discover' ? 'page' : undefined}
        >
          <Compass size={19} className="bottom-nav-icon" strokeWidth={2.3} />
          <span>Discover</span>
        </button>
      </div>
    </nav>
  );
}
