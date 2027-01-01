const LINKS = [["overview", "Overview"], ["calendar", "Calendar"], ["companies", "Companies"]];

export default function Sidebar({ page, onNavigate }) {
  return (
    <aside id="side">
      <div className="brand">
        <i>✓</i>INTERVIEW<em>TRACK</em>
      </div>
      <nav id="nav">
        {LINKS.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={page === id ? "page" : undefined} onClick={onNavigate}>
            {label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
