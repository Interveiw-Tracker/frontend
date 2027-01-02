import { useEffect, useRef } from "react";

// The signed-in User's name, opening a menu with their email and "Log out".
export default function UserMenu({ user, onLogOut }) {
  const menu = useRef();

  useEffect(() => {
    const close = (event) => {
      if (event.type === "keydown" ? event.key === "Escape" : !menu.current.contains(event.target)) {
        menu.current.open = false;
      }
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details className="user" ref={menu}>
      <summary className="btn">{user ? `${user.first_name} ${user.last_name}`.trim() : "Account"}</summary>
      <div className="card menu">
        {user && <span>{user.email}</span>}
        <button className="btn" type="button" onClick={onLogOut}>Log out</button>
      </div>
    </details>
  );
}
