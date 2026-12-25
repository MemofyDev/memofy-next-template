import {notFound} from 'next/navigation';
import {RESOURCES} from '@/domain/resources';
import {ResourcePage} from '@/presentation/pages/ResourcePage';

export default async function Page({params}: {params: Promise<{resource: string}>}) {
  const {resource} = await params;
  if (!RESOURCES.some((def) => def.id === resource)) notFound();
  return <ResourcePage key={resource} id={resource} />;
}
