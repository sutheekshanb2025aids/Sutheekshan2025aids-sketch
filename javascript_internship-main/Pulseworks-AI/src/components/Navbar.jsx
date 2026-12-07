function Navbar({
  taskCount,
  onToggleSidebar,
  user,
  activeView,
  onChangeView,
  unreadCount,
  onLogout,
}) {
  const views = [
    { id: 'tasks', label: 'Tasks' },
    { id: 'activity', label: 'Activity' },
    { id: 'chat', label: 'Team chat' },
    { id: 'notifications', label: `Notifications${unreadCount ? ` (${unreadCount})` : ''}` },
  ];

  return (
    <header className="navbar">
      <div className="navbar-left">
        {/* Menu button only visible on smaller screens */}
        <button
          type="button"
          className="menu-button"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          ☰
        </button>
        <span className="brand-title">PulseWorks AI</span>
      </div>

      <div className="navbar-right">
        <nav className="workspace-nav" aria-label="Workspace sections">
          {views.map((view) => (
            <button
              type="button"
              key={view.id}
              className={`workspace-nav-link ${activeView === view.id ? 'active' : ''}`}
              onClick={() => onChangeView(view.id)}
            >
              {view.label}
            </button>
          ))}
        </nav>
        <span className="task-count-pill">{taskCount} tasks</span>
        <span className="navbar-user">{user.name}</span>
        <button type="button" className="logout-button" onClick={onLogout}>Sign out</button>
      </div>
    </header>
  );
}

export default Navbar;
