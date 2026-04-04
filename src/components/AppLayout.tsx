import { Outlet } from "react-router-dom";
import { Navbar } from "./shared/Navbar";

export function AppLayout() {
  return (
    <div className="app-layout page-fade-in">
      <header className="app-header">
        <Navbar />
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        <p>&copy; {new Date().getFullYear()} Bubinoo</p>
      </footer>
    </div>
  );
}
