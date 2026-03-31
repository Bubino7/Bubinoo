// TODO(LB-06): optimistic UI + error states

export function LeaderboardPanel() {
  return (
    <div className="leaderboard-panel" style={{ border: '1px solid #eaeaea', padding: '1rem', borderRadius: '8px' }}>
      <h3>Top Scores</h3>
      <ul>
        <li>Loading scores...</li>
        {/* Render scores list here */}
      </ul>
    </div>
  );
}
