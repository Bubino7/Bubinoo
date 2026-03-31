import { PageContainer } from "../components/shared/PageContainer";
import { Section } from "../components/shared/Section";
import { IntroScene } from "../features/intro3d/IntroScene";

export function IntroPage() {
  // TODO: Add full-screen wrapper for R3F canvas
  // TODO: Implement "Skip Intro" button for returning users
  
  return (
    <PageContainer className="intro-page">
      <Section id="intro-scene-wrapper">
        <IntroScene />
      </Section>
    </PageContainer>
  );
}
