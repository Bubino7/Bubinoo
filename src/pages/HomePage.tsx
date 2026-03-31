import { PageContainer } from "../components/shared/PageContainer";
import { Section } from "../components/shared/Section";

export function HomePage() {
  // TODO(HOME-01): hero section with character asset
  // TODO(HOME-02): timeline sections for life/career
  // TODO(HOME-03): integrate GSAP ScrollTrigger
  // TODO(HOME-06): reduced-motion accessibility fallback
  
  return (
    <PageContainer className="home-page">
      <Section id="hero" title="Welcome to Bubinoo">
        <p>Hero section placeholder...</p>
      </Section>
      <Section id="timeline" title="Life & Career">
        <p>Timeline section placeholder...</p>
      </Section>
    </PageContainer>
  );
}
