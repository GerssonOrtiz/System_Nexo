'use client';

import { logoutAction } from '@/actions/users';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import Image from 'next/image';
import type { Profile } from '@/lib/supabase/types';
import type { LucideIcon } from 'lucide-react';
import {
  Ticket,
  Cpu,
  BookOpen,
  FolderKanban,
  Users,
  LogOut,
  UserCheck,
  Sun,
  Moon,
  PawPrint,
  EyeOff,
} from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { usePet } from '@/components/pet-provider';
import { PET_CATALOG } from '@/components/pet-sprites';

interface SidebarNavProps {
  profile: Profile;
}

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  show: boolean;
}

export function SidebarNav({ profile }: SidebarNavProps) {
  const pathname = usePathname();
  const isAdmin = profile.role === 'ADMIN_TI';
  const [expanded, setExpanded] = useState(false);
  const [petMenuOpen, setPetMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { enabled: petEnabled, petId, setEnabled: setPetEnabled, setPetId } = usePet();

  const navItems: NavItem[] = [
    {
      href: '/tickets',
      label: 'Mesa de Ayuda',
      icon: Ticket,
      show: true,
    },
    {
      href: '/taller',
      label: 'Taller de Tarjetas',
      icon: Cpu,
      show: isAdmin,
    },
    {
      href: '/proyectos',
      label: 'Proyectos',
      icon: FolderKanban,
      show: isAdmin,
    },
    {
      href: '/kb',
      label: 'Documentación',
      icon: BookOpen,
      show: true,
    },
    {
      href: '/admin/usuarios',
      label: 'Gestión de Usuarios',
      icon: Users,
      show: isAdmin,
    },
  ];

  return (
    <div className="flex items-center my-auto px-3 py-6 shrink-0 self-stretch">
      <aside
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        className={`vision-sidebar-capsule flex flex-col h-full max-h-[88vh] transition-all duration-300 ease-in-out overflow-hidden ${
          expanded ? 'w-56' : 'w-[72px]'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-200/80 dark:border-white/5 shrink-0">
          <div className="h-9 w-9 rounded-xl bg-indigo-600/15 dark:bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center shrink-0 overflow-hidden p-1">
            <Image
              src="/nexo_logo.png"
              alt="Nexo TI"
              width={32}
              height={32}
              className="h-full w-full object-contain"
            />
          </div>
          {expanded && (
            <div className="leading-tight whitespace-nowrap overflow-hidden">
              <span className="font-bold text-slate-900 dark:text-slate-100 tracking-wide text-sm block">NEXO TI</span>
              <span className="text-[10px] text-sky-600 dark:text-neon-blue tracking-wider uppercase font-semibold">Cabelab Lab</span>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {!expanded && (
            <div className="px-2 py-2 text-[9px] font-semibold text-slate-600 uppercase tracking-wider text-center">···</div>
          )}
          {expanded && (
            <div className="px-2 py-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">
              Módulos
            </div>
          )}
          {navItems
            .filter((item) => item.show)
            .map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={`vision-item-bubble flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-sky-500/10 text-sky-700 dark:bg-neon-blue/10 dark:text-neon-blue shadow-sm shadow-sky-500/10 dark:shadow-neon-blue/10 border border-sky-500/25 dark:border-neon-blue/20'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white border border-transparent'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-sky-600 dark:text-neon-blue' : 'text-slate-500'}`}
                  />
                  {expanded && (
                    <span className="whitespace-nowrap overflow-hidden text-ellipsis">{item.label}</span>
                  )}
                </Link>
              );
            })}
        </nav>

        {/* User Profile, Theme Toggle & Logout */}
        <div className="p-3 border-t border-slate-200/80 dark:border-white/5 shrink-0 space-y-1.5">
          <div className={`flex items-center gap-3 mb-2 ${expanded ? 'px-1' : 'justify-center'}`}>
            <div className="relative shrink-0">
              <div className="h-8 w-8 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300">
                <UserCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-bg-forge-mid animate-pulse" />
            </div>
            {expanded && (
              <div className="overflow-hidden flex-1 whitespace-nowrap">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{profile.full_name}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="text-[10px] text-slate-500 font-mono truncate">@{profile.username}</span>
                  <span className="text-[8px] px-1 py-0.5 rounded-full bg-indigo-500/10 dark:bg-neon-purple/10 border border-indigo-500/20 dark:border-neon-purple/20 text-indigo-700 dark:text-neon-purple font-bold">
                    {profile.is_superadmin ? 'SA' : profile.role === 'ADMIN_TI' ? 'ADM' : 'SOL'}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setPetMenuOpen((v) => !v)}
              title="Mascota"
              aria-label="Configurar mascota"
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                petEnabled
                  ? 'text-emerald-700 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-300 dark:bg-emerald-500/10 dark:border-emerald-500/25'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border-transparent dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-white/5'
              } ${expanded ? 'justify-start' : 'justify-center'}`}
            >
              <PawPrint className="h-3.5 w-3.5 shrink-0" />
              {expanded && (
                <span className="truncate">
                  {petEnabled
                    ? PET_CATALOG.find((p) => p.id === petId)?.name ?? 'Mascota'
                    : 'Mascota'}
                </span>
              )}
            </button>

            {petMenuOpen && expanded && (
              <div className="rounded-xl border border-slate-200/80 bg-white/90 p-1.5 space-y-1 dark:border-white/10 dark:bg-slate-900/90">
                <div className="grid grid-cols-2 gap-1">
                  {PET_CATALOG.map((pet) => {
                    const active = petEnabled && petId === pet.id;
                    return (
                      <button
                        key={pet.id}
                        type="button"
                        onClick={() => setPetId(pet.id)}
                        className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-all ${
                          active
                            ? 'bg-sky-500/15 text-sky-700 dark:bg-neon-blue/15 dark:text-neon-blue'
                            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5'
                        }`}
                      >
                        <span>{pet.emoji}</span>
                        <span className="truncate">{pet.name.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
                {petEnabled && (
                  <button
                    type="button"
                    onClick={() => {
                      setPetEnabled(false);
                      setPetMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-300 dark:hover:bg-red-950/30 transition-all"
                  >
                    <EyeOff className="h-3 w-3" />
                    <span>Ocultar mascota</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-white/5 border border-transparent transition-all ${
              expanded ? 'justify-start' : 'justify-center'
            }`}
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
            )}
            {expanded && (
              <span>{theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span>
            )}
          </button>

          <form action={logoutAction}>
            <button
              type="submit"
              title="Cerrar sesión"
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-red-600 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/20 border border-transparent hover:border-red-200 dark:hover:border-red-900/30 transition-all ${
                expanded ? 'justify-start' : 'justify-center'
              }`}
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              {expanded && <span>Cerrar sesión</span>}
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
