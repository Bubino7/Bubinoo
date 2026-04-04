import { PageContainer } from "../components/shared/PageContainer";
import { Section } from "../components/shared/Section";

export function ContactPage() {
  return (
    <PageContainer className="contact-page">
      <Section title="Contact me">
        <p className="contact-page__lead">
          Tu môžeš čoskoro doplniť e-mail, LinkedIn alebo jednoduchý kontaktný formulár.
        </p>
      </Section>
    </PageContainer>
  );
}
