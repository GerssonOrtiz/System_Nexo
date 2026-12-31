import { requireAuth } from '@/lib/auth';
import { SidebarNav } from '@/components/sidebar-nav';
import { PetProvider } from '@/components/pet-provider';
import { PetCompanion } from '@/components/pet-companion';
import Image from 'next/image';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireAuth();

  return (
    <PetProvider>
      <div className="relative flex min-h-screen bg-slate-50 text-black dark:bg-bg-forge dark:text-text-primary">
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
          <Image
            src="/Fondo_Nexo_claro.png"
            alt=""
            fill
            priority
            quality={75}
            sizes="100vw"
            className="object-cover object-center select-none opacity-75 dark:hidden"
          />
          <Image
            src="/Fondo_Nexo.png"
            alt=""
            fill
            priority
            quality={75}
            sizes="100vw"
            className="hidden object-cover object-center select-none dark:block"
          />
          <div className="absolute inset-0 bg-white/35 dark:bg-slate-950/75" />
        </div>
        <div className="relative z-10 flex min-h-screen w-full">
          <SidebarNav profile={profile} />
          <div className="flex-1 flex flex-col min-w-0">
            <main className="flex-1 p-6 overflow-y-auto">
              {children}
            </main>
          </div>
        </div>
        <PetCompanion />
      </div>
    </PetProvider>
  );
}
