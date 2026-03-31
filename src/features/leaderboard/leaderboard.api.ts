// TODO(LB-01): Firestore collection schema for scores
// TODO(LB-04): admin highscore seed/read
// TODO(LB-05): anti-spam/rate-limit strategy

export async function submitScore(score: number, username: string) {
  // TODO(LB-02): submit score with basic validation
  console.log(`Submitting score: ${score} for user: ${username}`);
}

export async function fetchTopScores(limitCount: number = 10) {
  // TODO(LB-03): fetch top N scores sorted desc
  console.log(`Fetching top ${limitCount} scores...`);
  return [];
}
