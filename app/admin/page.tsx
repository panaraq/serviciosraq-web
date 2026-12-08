import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { hasEditorSession } from '@/lib/session';
import LoginForm from './LoginForm';

export const dynamic = 'force-dynamic';

function safeAdminTarget(raw: string | undefined, fallback: string): string {
  if (raw && raw.startsWith('/admin/') && !raw.startsWith('//')) {
    return raw;
  }
  return fallback;
}

// Entrada al editor de la web y al Cotizador RAQ (cotizar.serviciosraq.com).
export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  const host = (await headers()).get('host')?.toLowerCase() ?? '';
  const defaultDest = host.startsWith('cotizar.') ? '/admin/cotizador' : '/admin/editor';
  const target = safeAdminTarget(sp?.next, defaultDest);

  if (await hasEditorSession()) redirect(target);
  return <LoginForm redirectTo={target} isCotizador={target.includes('cotizador')} />;
}
