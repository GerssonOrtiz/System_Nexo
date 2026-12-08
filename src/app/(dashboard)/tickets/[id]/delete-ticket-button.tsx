'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteTicket } from '@/actions/tickets';
import { toast } from 'sonner';
import { Trash2, Loader2 } from 'lucide-react';

interface Props {
  ticketId: string;
}

export function DeleteTicketButton({ ticketId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm('¿Estás seguro de que deseas eliminar este ticket?')) return;

    setLoading(true);
    const res = await deleteTicket({ ticketId });
    setLoading(false);

    if (res.success) {
      toast.success('Ticket eliminado');
      router.push('/tickets');
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-700 text-white border border-rose-800 hover:bg-rose-800 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20 dark:hover:bg-red-500/20 disabled:opacity-50 transition-colors cursor-pointer"
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Trash2 className="h-3.5 w-3.5" />
      )}
      <span>Eliminar</span>
    </button>
  );
}
