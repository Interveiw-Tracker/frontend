import UserMenu from "./UserMenu.jsx";

export default function Header({ title, user, onLogOut, light, onToggleTheme, menuExpanded, onToggleMenu, showActions, ready, onLog, onSchedule }) {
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
            <button className="btn" type="button" disabled={!ready} onClick={onSchedule}>Schedule interview</button>
            <button className="btn primary" type="button" disabled={!ready} onClick={onLog}>
              Log a recruiter contact
            </button>
          </>
        )}
        <UserMenu user={user} onLogOut={onLogOut} />
      </div>
    </header>
  );
}
