import { notFound } from 'next/navigation';
import PublicWorkstation from '@/components/PublicWorkstation';
import { sections } from '@/lib/public-reader';

export default function ExplorePage({ params, searchParams }) {
  if (!Object.hasOwn(sections, params.section)) notFound();
  const repo = typeof searchParams.repo === 'string' ? searchParams.repo : '';
  return <PublicWorkstation key={params.section + ':' + repo} section={params.section} initialRepo={repo} />;
}
