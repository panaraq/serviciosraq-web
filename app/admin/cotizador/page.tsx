import { redirect } from 'next/navigation';
import { hasEditorSession } from '@/lib/session';
import CotizadorApp from './CotizadorApp';

export const dynamic = 'force-dynamic';

export default async function CotizadorPage() {
  if (!(await hasEditorSession())) {
    redirect('/admin?next=/admin/cotizador');
  }
  return <CotizadorApp />;
}
