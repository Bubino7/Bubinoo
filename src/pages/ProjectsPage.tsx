import { PageContainer } from "../components/shared/PageContainer";
import { Section } from "../components/shared/Section";
import { ProjectsGrid } from "../features/projects/ProjectsGrid";

export function ProjectsPage() {
  // TODO: Add category filtering/sorting for projects
  
  return (
    <PageContainer className="projects-page">
      <Section title="My Projects">
        <ProjectsGrid />
      </Section>
    </PageContainer>
  );
}
