import { PageContainer } from "../components/shared/PageContainer";
import { Section } from "../components/shared/Section";
import { LeaderboardPanel } from "../features/leaderboard/LeaderboardPanel";

export function MiniGamePage() {
  // TODO: Add the actual mini-game canvas/logic here
  // TODO: Add instructions modal or overlay
  
  return (
    <PageContainer className="minigame-page">
      <Section title="Mini Game">
        <p>Game canvas placeholder...</p>
        <LeaderboardPanel />
      </Section>
    </PageContainer>
  );
}
