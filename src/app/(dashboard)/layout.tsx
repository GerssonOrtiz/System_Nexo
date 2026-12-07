import { requireAuth } from '@/lib/auth';
import { SidebarNav } from '@/components/sidebar-nav';
import Image from 'next/image';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireAuth();

  return (
    <div className="relative flex min-h-screen bg-bg-forge text-text-primary">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <Image
          src="/Fondo_Nexo.png"
          alt=""
          fill
          priority
          quality={75}
          sizes="100vw"
          className="object-cover object-center select-none"
        />
        <div className="absolute inset-0 bg-slate-950/75" />
      </div>
      <div className="relative z-10 flex min-h-screen w-full">
        <SidebarNav profile={profile} />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Floating glass navbar */}
        <header className="mx-4 mt-3 mb-0 shrink-0">
          <div className="glass-card rounded-2xl px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span className="text-xs font-medium text-slate-400">Sistema Conectado</span>
            </div>
            <div className="text-xs text-slate-500">
              Organización:{' '}
              <span className="text-neon-blue font-semibold">Cabelab TI</span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 pt-5 overflow-y-auto">
          {children}
        </main>
      </div>
      </div>
    </div>
  );
}
