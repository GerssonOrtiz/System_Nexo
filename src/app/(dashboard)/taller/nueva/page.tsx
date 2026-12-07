import { requireRole } from '@/lib/auth';
import { NewBoardForm } from './new-board-form';

export default async function NewBoardPage() {
  await requireRole(['ADMIN_TI']);
  return <NewBoardForm />;
}
