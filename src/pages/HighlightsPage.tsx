import { PageContainer } from "../components/shared/PageContainer";
import { Section } from "../components/shared/Section";

export function HighlightsPage() {
  // TODO(HOME-04): YouTube highlights embed section
  // TODO(HOME-05): shader-art section placeholder
  
  return (
    <PageContainer className="highlights-page">
      <Section id="youtube-highlights" title="Video Highlights">
        <p>YouTube embeds placeholder...</p>
      </Section>
      <Section id="shader-art" title="Shader Art">
        <p>Shader-art placeholder...</p>
      </Section>
    </PageContainer>
  );
}
