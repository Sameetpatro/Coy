import { useCallback, useEffect, useState } from 'react';
import { fetchFeed, fetchMatches, postSwipe, resetDemo } from './api/client';
import BottomNav from './components/BottomNav';
import DiscoverView from './components/DiscoverView';
import HomeView from './components/HomeView';
import MatchDialog from './components/MatchDialog';
import TopBar from './components/TopBar';
import type { DiscoverSegment, MatchProfile, NavTab, Profile, SwipeDirection } from './types';
import {
  isSoundMuted,
  playMatchFanfareSound,
  playNavSwitchSound,
  setSoundMuted,
} from './utils/sounds';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('discover');
  const [discoverSegment, setDiscoverSegment] = useState<DiscoverSegment>('swipe');
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [matches, setMatches] = useState<MatchProfile[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [activeMatchPopup, setActiveMatchPopup] = useState<MatchProfile | null>(null);
  const [swipeAuraRatio, setSwipeAuraRatio] = useState(0);
  const [isHoldingNetwork, setIsHoldingNetwork] = useState(false);
  const [isExploreOpen, setIsExploreOpen] = useState(false);
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoadingFeed(true);
    setLoadingMatches(true);
    setErrorBanner(null);
    try {
      const [feedData, matchesData] = await Promise.all([fetchFeed(), fetchMatches()]);
      setProfiles(feedData.profiles);
      setMatches(matchesData.matches);
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? err.message
          : 'Could not reach Coy API. Check your Neon DATABASE_URL and backend server.'
      );
    } finally {
      setLoadingFeed(false);
      setLoadingMatches(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSelectTab = (tab: NavTab) => {
    if (tab === activeTab) return;
    playNavSwitchSound(tab);
    setActiveTab(tab);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setSoundMuted(next);
    setMuted(next);
  };

  const handleSwipe = useCallback(async (profile: Profile, direction: SwipeDirection) => {
    setProfiles((prev) => prev.filter((p) => p.id !== profile.id));

    try {
      const result = await postSwipe(profile.id, direction);
      if (result.isMatch && result.match) {
        const createdMatch = result.match;
        setMatches((prev) => [createdMatch, ...prev.filter((m) => m.id !== createdMatch.id)]);
        setActiveMatchPopup(createdMatch);
        playMatchFanfareSound();
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save swipe.');
    }
  }, []);

  const handleResetDemo = useCallback(async () => {
    await resetDemo();
    await loadData();
  }, [loadData]);

  const auraBackground =
    swipeAuraRatio > 0.05
      ? 'radial-gradient(circle at 75% 45%, rgba(255, 51, 119, 0.25), transparent 65%)'
      : swipeAuraRatio < -0.05
        ? 'radial-gradient(circle at 25% 45%, rgba(247, 220, 92, 0.28), transparent 65%)'
        : 'none';

  return (
    <div className="coy-shell">
      <div className="ambient-orb ambient-orb--pink" aria-hidden="true" />
      <div className="ambient-orb ambient-orb--lilac" aria-hidden="true" />
      <div className="ambient-orb ambient-orb--yellow" aria-hidden="true" />

      <div
        className="swipe-aura"
        aria-hidden="true"
        style={{
          background: auraBackground,
          opacity: Math.min(1, Math.abs(swipeAuraRatio)),
        }}
      />

      <div className={`chrome-top-wrap ${isHoldingNetwork ? 'is-slid-away' : ''}`}>
        <TopBar muted={muted} onToggleMute={handleToggleMute} />
      </div>

      <main className={`coy-main ${isExploreOpen && activeTab === 'discover' ? 'is-explored' : ''}`}>
        {errorBanner && activeTab === 'discover' && !isHoldingNetwork && (
          <div
            role="alert"
            className="ios-glass"
            style={{
              marginBottom: 12,
              padding: '10px 14px',
              borderRadius: 18,
              background: 'rgba(255, 232, 241, 0.9)',
              border: '1.5px solid #ff3377',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: '#880e3f',
              maxWidth: 460,
              marginInline: 'auto',
              width: '100%',
            }}
          >
            {errorBanner}
          </div>
        )}

        {activeTab === 'home' ? (
          <HomeView />
        ) : (
          <DiscoverView
            profiles={profiles}
            matches={matches}
            loadingFeed={loadingFeed}
            loadingMatches={loadingMatches}
            segment={discoverSegment}
            onSegmentChange={setDiscoverSegment}
            onSwipe={handleSwipe}
            onResetDemo={handleResetDemo}
            onSwipeAuraChange={setSwipeAuraRatio}
            onHoldingNetworkChange={setIsHoldingNetwork}
            onExploreOpenChange={setIsExploreOpen}
          />
        )}
      </main>

      <div className={`chrome-bottom-wrap ${isHoldingNetwork ? 'is-slid-away' : ''}`}>
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </div>

      <MatchDialog
        match={activeMatchPopup}
        onClose={() => setActiveMatchPopup(null)}
        onViewMatches={() => setDiscoverSegment('matches')}
      />
    </div>
  );
}
