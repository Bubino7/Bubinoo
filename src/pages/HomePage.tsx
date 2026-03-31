import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <div>
      <h2>Home</h2>
      <p>Welcome to the home page!</p>
      <Link to="/" style={{ color: '#0070f3' }}>&larr; Back to Intro</Link>
    </div>
  );
}