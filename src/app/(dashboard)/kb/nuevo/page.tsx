import { requireRole } from '@/lib/auth';
import { NewKbArticleForm } from './new-kb-form';

export default async function NewKbArticlePage() {
  await requireRole(['ADMIN_TI']);
  return <NewKbArticleForm />;
}
