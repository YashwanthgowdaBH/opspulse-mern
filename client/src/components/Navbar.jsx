import { Activity, LogOut } from 'lucide-react';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'incidents', label: 'Incidents' },
  { id: 'services', label: 'Services' },
];

export function Navbar({ user, activeTab, onTabChange, onLogout }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={18} />
          </div>
          <span>OpsPulse</span>
        </div>

        <nav className="nav-tabs" aria-label="Primary navigation">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => onTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="nav-user">
          <div className="user-pill">
            <span>{user.name}</span>
            <span>{user.role}</span>
          </div>
          <button type="button" className="btn btn-sm" onClick={onLogout}>
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
