import { Link } from "react-router-dom";

export function IntroPage() {
  return (
    <div style={{ textAlign: 'center', marginTop: '4rem' }}>
      <h2>Welcome to my Intro</h2>
      <p>This is the starting point of the portfolio.</p>
      <Link to="/home" style={{ display: 'inline-block', marginTop: '1rem', padding: '0.5rem 1rem', background: '#0070f3', color: '#fff', borderRadius: '4px' }}>
        Go to Home
      </Link>
    </div>
  );
}