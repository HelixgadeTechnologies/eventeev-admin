'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  PieChart,
  ShoppingBag,
  FolderClosed,
  UserSquare2,
  IdCard,
  Users,
  BookOpen,
  MessageSquare,
  ChevronRight,
  ChevronDown,
  LogOut,
  X,
} from 'lucide-react';
import { useAdminData } from './AdminDataContext';
import Logo from './Logo';

interface SidebarProps {
  isOpen?: boolean;
  collapsed?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen = false, collapsed = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { users } = useAdminData();
  const [quickTab, setQuickTab] = useState<'favorites' | 'recently'>('favorites');
  const [userMenuExpanded, setUserMenuExpanded] = useState(true);

  const adminUser = users.find((u) => u.role?.toLowerCase() === 'admin');
  const displayName = adminUser
    ? `${adminUser.firstName || ''} ${adminUser.lastName || ''}`.trim() || adminUser.name || 'Eventeev'
    : 'Eventeev';

  const handleLogout = () => {
    localStorage.removeItem('eventeev_admin_token');
    router.push('/login');
  };

  const dashboardNav = [
    { label: 'Overview', href: '/dashboard', icon: PieChart, hasChevron: false },
    { label: 'Events', href: '/events', icon: ShoppingBag, hasChevron: true },
    { label: 'Revenue', href: '/revenue', icon: FolderClosed, hasChevron: true },
  ];

  const userDirectorySubItems = [
    { label: 'Overview', href: '/users' },
    { label: 'Events', href: '/events' },
    { label: 'Waitlist', href: '/waitlist' },
    { label: 'Notifications', href: '/notifications' },
    { label: 'Quizzes', href: '/games' },
    { label: 'Create Quiz', href: '/games/create' },
  ];

  const pageNav = [
    { label: 'Account', href: '/settings', icon: IdCard },
    { label: 'Waitlist', href: '/waitlist', icon: Users },
    { label: 'Games', href: '/games', icon: BookOpen },
    { label: 'Finance', href: '/revenue', icon: MessageSquare },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/25 backdrop-blur-[1px] z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-[212px] bg-white border-r border-black/[0.08] flex flex-col justify-between py-5 px-4 transition-transform duration-200 ease-out select-none ${isOpen ? 'translate-x-0' : '-translate-x-full'
          } ${collapsed ? 'lg:-translate-x-full' : 'lg:translate-x-0'}`}
      >
        <div className="space-y-6 overflow-y-auto pr-0.5">
          {/* Top Brand Logo */}
          <div className="flex items-center justify-between px-2">
            <Link href="/dashboard" onClick={onClose} className="flex items-center min-w-0">
              <Logo size="sm" showBadge={false} />
            </Link>

            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-1 rounded-lg text-black/40 hover:text-[#1C1C1C] hover:bg-black/[0.04]"
                aria-label="Close sidebar"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Favorites / Recently */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-4 px-2">
              <button
                type="button"
                onClick={() => setQuickTab('favorites')}
                className={`text-sm transition-colors cursor-pointer ${quickTab === 'favorites' ? 'text-black/40' : 'text-black/20 hover:text-black/40'
                  }`}
              >
                Favorites
              </button>
              <button
                type="button"
                onClick={() => setQuickTab('recently')}
                className={`text-sm transition-colors cursor-pointer ${quickTab === 'recently' ? 'text-black/40' : 'text-black/20 hover:text-black/40'
                  }`}
              >
                Recently
              </button>
            </div>

            <div className="space-y-0.5">
              {(quickTab === 'favorites'
                ? [
                  { label: 'Overview', href: '/dashboard' },
                  { label: 'Events', href: '/events' },
                ]
                : [
                  { label: 'Waitlist', href: '/waitlist' },
                  { label: 'Games', href: '/games' },
                ]
              ).map((item) => (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  onClick={onClose}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm text-[#1C1C1C] hover:bg-black/[0.04] transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-black/20 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Dashboards */}
          <div className="space-y-1">
            <p className="px-3 py-1 text-xs text-black/40 font-normal">Dashboards</p>
            {dashboardNav.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/dashboard' && pathname.startsWith(item.href));
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`relative flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-sm transition-colors ${isActive
                    ? 'bg-black/[0.04] text-[#1C1C1C]'
                    : 'text-[#1C1C1C] hover:bg-black/[0.03]'
                    }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-full bg-orange-500" />
                  )}
                  <span className="w-4 flex items-center justify-center text-black/25 shrink-0">
                    {item.hasChevron && !isActive ? <ChevronRight size={14} /> : null}
                  </span>
                  <Icon size={16} strokeWidth={1.75} className="text-[#1C1C1C] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Pages */}
          <div className="space-y-1">
            <p className="px-3 py-1 text-xs text-black/40 font-normal">Pages</p>

            {/* Expandable User Profile / Directory group */}
            <div>
              <button
                type="button"
                onClick={() => setUserMenuExpanded((prev) => !prev)}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-sm text-[#1C1C1C] hover:bg-black/[0.03] transition-colors cursor-pointer"
              >
                <span className="w-4 flex items-center justify-center text-black/25 shrink-0">
                  {userMenuExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </span>
                <UserSquare2 size={16} strokeWidth={1.75} className="text-[#1C1C1C] shrink-0" />
                <span className="truncate">User Directory</span>
              </button>

              {userMenuExpanded && (
                <div className="mt-0.5 space-y-0.5">
                  {userDirectorySubItems.map((sub) => {
                    const isSubActive =
                      pathname === sub.href ||
                      (sub.href === '/users' && pathname.startsWith('/users/'));
                    return (
                      <Link
                        key={sub.label}
                        href={sub.href}
                        onClick={onClose}
                        className={`block pl-11 pr-3 py-1.5 rounded-xl text-sm transition-colors ${isSubActive
                          ? 'bg-[#FFF1E6]/80 text-orange-600 font-medium'
                          : 'text-[#1C1C1C] hover:bg-black/[0.03]'
                          }`}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {pageNav.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onClose}
                  className={`relative flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-sm transition-colors ${isActive
                    ? 'bg-black/[0.04] text-[#1C1C1C]'
                    : 'text-[#1C1C1C] hover:bg-black/[0.03]'
                    }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-full bg-orange-500" />
                  )}
                  <span className="w-4 flex items-center justify-center text-black/25 shrink-0">
                    <ChevronRight size={14} />
                  </span>
                  <Icon size={16} strokeWidth={1.75} className="text-[#1C1C1C] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Bottom Admin Profile & Sign Out */}
        <div className="pt-3 border-t border-black/[0.06] space-y-1.5">
          <Link
            href="/settings"
            onClick={onClose}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-black/[0.04] transition-colors min-w-0"
          >
            {adminUser?.avatar ? (
              <img
                src={adminUser.avatar}
                alt={displayName}
                className="w-5 h-5 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-[#FFF1E6] text-orange-600 text-[10px] font-semibold flex items-center justify-center shrink-0">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="text-xs text-[#1C1C1C] truncate">{displayName}</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-black/50 hover:text-[#1C1C1C] hover:bg-black/[0.04] transition-colors cursor-pointer"
          >
            <LogOut size={14} strokeWidth={1.75} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
