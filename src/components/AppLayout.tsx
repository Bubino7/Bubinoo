import { Outlet } from "react-router-dom";

export function AppLayout() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <header style={{ padding: '1rem', background: '#fff', borderBottom: '1px solid #eaeaea' }}>
        <h1>Bubinoo Portfolio</h1>
      </header>
      <main style={{ flex: 1, padding: '2rem' }}>
        <Outlet />
      </main>
      <footer style={{ padding: '1rem', textAlign: 'center', background: '#fff', borderTop: '1px solid #eaeaea' }}>
        <p>&copy; {new Date().getFullYear()} Bubinoo</p>
      </footer>
    </div>
  );
}