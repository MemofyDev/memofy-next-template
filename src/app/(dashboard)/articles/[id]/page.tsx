import {ArticleFormPage} from '@/presentation/pages/ArticleFormPage';

export default async function Page({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  return <ArticleFormPage key={id} id={id} />;
}
