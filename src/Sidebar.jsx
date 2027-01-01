import { PAGES } from "./pages.js";

export default function Sidebar({ page, onNavigate }) {
  return (
    <aside id="side">
      <div className="brand">
        <i>✓</i>INTERVIEW<em>TRACK</em>
      </div>
      <nav id="nav">
        {Object.entries(PAGES).map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={page === id ? "page" : undefined} onClick={onNavigate}>
            {label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
