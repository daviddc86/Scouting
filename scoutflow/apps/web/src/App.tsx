import { useState } from 'react';
import { PlayersList } from './features/players/PlayersList';
import { PlayerDetail } from './features/players/PlayerDetail';
import { CreatePlayerForm } from './features/players/CreatePlayerForm';
import { Dashboard } from './features/dashboard/Dashboard';
import { TeamsList } from './features/teams/TeamsList';
import { TeamDetail } from './features/teams/TeamDetail';
import { CreateTeamForm } from './features/teams/CreateTeamForm';
import { MatchesList } from './features/matches/MatchesList';
import { MatchDetail } from './features/matches/MatchDetail';
import { CreateMatchForm } from './features/matches/CreateMatchForm';

type View =
  | { page: 'dashboard' }
  | { page: 'players' }
  | { page: 'player-detail'; id: string }
  | { page: 'new-player' }
  | { page: 'teams' }
  | { page: 'team-detail'; id: string }
  | { page: 'new-team' }
  | { page: 'matches' }
  | { page: 'match-detail'; id: string }
  | { page: 'new-match' };

export default function App() {
  const [view, setView] = useState<View>({ page: 'dashboard' });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function openRecent(type: 'player' | 'team' | 'match', id: string) {
    if (type === 'player') setView({ page: 'player-detail', id });
    if (type === 'team') setView({ page: 'team-detail', id });
    if (type === 'match') setView({ page: 'match-detail', id });
  }

  const navItems = [
    { id: 'dashboard', label: 'Panel', icon: '▦' },
    { id: 'players',   label: 'Jugadores', icon: '⚽' },
    { id: 'teams', label: 'Equipos', icon: '🛡' },
    { id: 'matches', label: 'Partidos', icon: '🏟' },
  ];

  return (
    <div className="sf-layout">
      {/* Top bar */}
      <header className="sf-topbar">
        <button
          className="sf-btn sf-btn--ghost sf-btn--sm"
          style={{ display: 'none' }}
          onClick={() => setSidebarOpen(o => !o)}
          aria-label="Menú"
        >
          ☰
        </button>
        <span className="sf-logo">Scout<span>Flow</span></span>
        <div style={{ flex: 1 }} />
        <span className="sf-text-mono sf-text-muted" style={{ fontSize: '0.6875rem' }}>
          DEMO · v0.1.0
        </span>
      </header>

      {/* Sidebar */}
      <nav className="sf-sidebar">
        <div className="sf-nav-section">
          <div className="sf-nav-label">Menú</div>
          {navItems.map(item => (
            <div
              key={item.id}
              className={`sf-nav-item ${view.page === item.id ? 'active' : ''}`}
              onClick={() => setView({ page: item.id as 'dashboard' | 'players' | 'teams' | 'matches' })}
            >
              <span style={{ fontSize: '1rem' }}>{item.icon}</span>
              {item.label}
            </div>
          ))}
        </div>

        <div className="sf-nav-section" style={{ marginTop: 'auto' }}>
          <div className="sf-nav-label">Cuenta</div>
          <div className="sf-nav-item">
            <span>👤</span>
            Scout Demo
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="sf-main">
        {view.page === 'dashboard' && (
          <Dashboard
            onGoToPlayers={() => setView({ page: 'players' })}
            onNewPlayer={() => setView({ page: 'new-player' })}
            onGoToTeams={() => setView({ page: 'teams' })}
            onGoToMatches={() => setView({ page: 'matches' })}
            onOpenRecent={openRecent}
          />
        )}
        {view.page === 'players' && (
          <PlayersList
            onSelectPlayer={id => setView({ page: 'player-detail', id })}
            onNewPlayer={() => setView({ page: 'new-player' })}
          />
        )}
        {view.page === 'player-detail' && (
          <PlayerDetail
            playerId={view.id}
            onBack={() => setView({ page: 'players' })}
          />
        )}
        {view.page === 'new-player' && (
          <CreatePlayerForm
            onCreated={id => setView({ page: 'player-detail', id })}
            onCancel={() => setView({ page: 'players' })}
          />
        )}
        {view.page === 'teams' && (
          <TeamsList
            onSelectTeam={(id) => setView({ page: 'team-detail', id })}
            onNewTeam={() => setView({ page: 'new-team' })}
          />
        )}
        {view.page === 'new-team' && (
          <CreateTeamForm
            onCreated={(id) => setView({ page: 'team-detail', id })}
            onCancel={() => setView({ page: 'teams' })}
          />
        )}
        {view.page === 'team-detail' && (
          <TeamDetail teamId={view.id} onBack={() => setView({ page: 'teams' })} />
        )}
        {view.page === 'matches' && (
          <MatchesList
            onSelectMatch={(id) => setView({ page: 'match-detail', id })}
            onNewMatch={() => setView({ page: 'new-match' })}
          />
        )}
        {view.page === 'new-match' && (
          <CreateMatchForm
            onCreated={(id) => setView({ page: 'match-detail', id })}
            onCancel={() => setView({ page: 'matches' })}
          />
        )}
        {view.page === 'match-detail' && (
          <MatchDetail matchId={view.id} onBack={() => setView({ page: 'matches' })} />
        )}
      </main>
    </div>
  );
}
