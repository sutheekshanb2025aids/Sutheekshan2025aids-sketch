// Sidebar with simple priority filters; slides open on mobile screens
function Sidebar({ isOpen, selectedFilter, onSelectFilter, onClose }) {
  const filterOptions = [
    { value: 'all', label: 'All Tasks' },
    { value: 'high', label: 'High Priority' },
    { value: 'medium', label: 'Medium Priority' },
    { value: 'low', label: 'Low Priority' },
  ];

  // Update the filter and close the mobile drawer when an item is clicked
  function handleFilterClick(value) {
    onSelectFilter(value);
    onClose();
  }

  return (
    <>
      {/* Dark overlay shown behind the sidebar on mobile when open */}
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <h2 className="sidebar-title">Filters</h2>
          <button
            type="button"
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Task priority filters">
          {filterOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`sidebar-link ${
                selectedFilter === option.value ? 'active' : ''
              }`}
              onClick={() => handleFilterClick(option.value)}
            >
              {option.label}
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
