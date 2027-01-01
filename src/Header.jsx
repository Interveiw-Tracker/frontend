export default function Header({ title, light, onToggleTheme, menuExpanded, onToggleMenu, showActions, canLog, onLog }) {
  return (
    <header>
      <div className="tl">
        <button
          className="burger"
          type="button"
          aria-label="Menu"
          aria-controls="side"
          aria-expanded={menuExpanded}
          onClick={onToggleMenu}
        >
          <span />
          <span />
          <span />
        </button>
        <h1>{title}</h1>
      </div>
      <div className="actions">
        <button className="btn" type="button" onClick={onToggleTheme}>
          {light ? "Dark mode" : "Light mode"}
        </button>
        {showActions && (
          <>
            {/* Enabled by ticket 05. */}
            <button className="btn" type="button" disabled>Schedule interview</button>
            <button className="btn primary" type="button" disabled={!canLog} onClick={onLog}>
              Log a recruiter contact
            </button>
          </>
        )}
      </div>
    </header>
  );
}
