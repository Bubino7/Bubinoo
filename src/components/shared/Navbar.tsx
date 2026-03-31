import { NavLink } from "react-router-dom";

export function Navbar() {
  // TODO: Add active states highlighting (e.g., underlining active link)
  // TODO: Add mobile hamburger menu state
  // TODO: Integrate theme toggle (dark/light/accent modes)

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <NavLink to="/">Bubinoo</NavLink>
      </div>
      <ul className="navbar-links">
        <li><NavLink to="/">Intro</NavLink></li>
        <li><NavLink to="/home">Home</NavLink></li>
        <li><NavLink to="/projects">Projects</NavLink></li>
        <li><NavLink to="/highlights">Highlights</NavLink></li>
        <li><NavLink to="/minigame">Mini-Game</NavLink></li>
      </ul>
    </nav>
  );
}
