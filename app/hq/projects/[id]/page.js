import ProjectWorkstation from '@/components/ProjectWorkstation';

export default function ProjectWorkstationPage({ params }) {
  return <ProjectWorkstation projectId={params.id} />;
}
