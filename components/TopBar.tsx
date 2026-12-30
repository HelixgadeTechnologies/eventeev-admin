'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  Bell,
  PanelLeft,
  PanelRight,
  Star,
  Sun,
  History,
} from 'lucide-react';
import { useAdminData } from './AdminDataContext';

interface TopBarProps {
  onToggleLeftSidebar?: () => void;
  onToggleRightPanel?: () => void;
}

const routeMeta: Record<string, { section: string; label: string }> = {
  '/dashboard': { section: 'Dashboards', label: 'Default' },
  '/events': { section: 'Dashboards', label: 'Events' },
  '/users': { section: 'Pages', label: 'Users' },
  '/waitlist': { section: 'Pages', label: 'Waitlist' },
  '/revenue': { section: 'Dashboards', label: 'Revenue' },
  '/games': { section: 'Pages', label: 'Games' },
  '/games/create': { section: 'Pages', label: 'Create Quiz' },
  '/notifications': { section: 'Pages', label: 'Notifications' },
  '/settings': { section: 'Pages', label: 'Account' },
};

export default function TopBar({ onToggleLeftSidebar, onToggleRightPanel }: TopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    events,
    users,
    waitlist,
    quizzes,
    unreadNotificationsCount,
    isRefreshing,
    refreshData,
  } = useAdminData();

  const [starred, setStarred] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentRoute =
    routeMeta[pathname] ||
    (pathname.startsWith('/events/')
      ? { section: 'Events', label: 'Event Details' }
      : pathname.startsWith('/users/')
        ? { section: 'Users', label: 'User Details' }
        : { section: 'Dashboards', label: 'Overview' });

  const q = searchQuery.trim().toLowerCase();
  const searchResults = q
    ? [
      ...events
        .filter((e) => e.title?.toLowerCase().includes(q) || e.category?.toLowerCase().includes(q))
        .slice(0, 3)
        .map((e) => ({
          id: `evt-${e._id || e.id}`,
          title: e.title,
          type: 'Event',
          href: `/events/${e._id || e.id}`,
        })),
      ...users
        .filter((u) => {
          const name = `${u.firstName || ''} ${u.lastName || ''} ${u.name || ''}`.toLowerCase();
          return name.includes(q) || u.email?.toLowerCase().includes(q);
        })
        .slice(0, 3)
        .map((u) => ({
          id: `usr-${u._id || u.id || u.email}`,
          title: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.name || u.email,
          type: 'User',
          href: u._id || u.id ? `/users/${u._id || u.id}` : '/users',
        })),
      ...waitlist
        .filter((w) => {
          const name = `${w.firstName || ''} ${w.lastName || ''} ${w.name || ''}`.toLowerCase();
          return name.includes(q) || w.email?.toLowerCase().includes(q);
        })
        .slice(0, 2)
        .map((w) => ({
          id: `wl-${w._id || w.id || w.email}`,
          title: `${w.firstName || ''} ${w.lastName || ''}`.trim() || w.name || w.email,
          type: 'Waitlist',
          href: '/waitlist',
        })),
      ...quizzes
        .filter((qz) => qz.title?.toLowerCase().includes(q))
        .slice(0, 2)
        .map((qz) => ({
          id: `qz-${qz._id}`,
          title: qz.title,
          type: 'Quiz',
          href: '/games',
        })),
    ]
    : [];

  return (
    <header className="sticky top-0 z-30 h-[68px] px-5 sm:px-7 bg-white border-b border-black/[0.08] flex items-center justify-between gap-4">
      {/* Left: Sidebar Toggle, Star, Breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onToggleLeftSidebar}
          className="p-1.5 rounded-lg text-[#1C1C1C] hover:bg-black/[0.04] transition-colors cursor-pointer"
          aria-label="Toggle left sidebar"
        >
          <PanelLeft size={18} strokeWidth={1.6} />
        </button>

        <button
          type="button"
          onClick={() => setStarred((s) => !s)}
          className="p-1.5 rounded-lg text-[#1C1C1C] hover:bg-black/[0.04] transition-colors cursor-pointer hidden sm:inline-flex"
          aria-label="Bookmark view"
        >
          <Star
            size={18}
            strokeWidth={1.6}
            className={starred ? 'fill-[#1C1C1C] text-[#1C1C1C]' : ''}
          />
        </button>

        <nav className="flex items-center gap-2.5 text-sm ml-1 truncate">
          <Link
            href="/dashboard"
            className="text-black/40 hover:text-[#1C1C1C] transition-colors truncate"
          >
            {currentRoute.section}
          </Link>
          <span className="text-black/20">/</span>
          <span className="text-[#1C1C1C] font-normal truncate">{currentRoute.label}</span>
        </nav>
      </div>

      {/* Right: Search Input + Utility Icons */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <div className="relative hidden md:block w-44 lg:w-48" ref={searchBoxRef}>
          <Search
            size={14}
            strokeWidth={1.75}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-black/25 pointer-events-none"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search"
            className="w-full bg-black/[0.04] hover:bg-black/[0.06] focus:bg-black/[0.06] rounded-xl py-1.5 pl-8 pr-10 text-xs text-[#1C1C1C] placeholder:text-black/25 outline-none transition-colors"
          />
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-black/25 pointer-events-none select-none">
            ⌘K
          </span>

          {searchOpen && q.length > 0 && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-black/[0.08] shadow-lg p-2 z-50">
              {searchResults.length > 0 ? (
                <div className="space-y-0.5">
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        router.push(item.href);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left hover:bg-black/[0.04] transition-colors cursor-pointer"
                    >
                      <span className="text-xs text-[#1C1C1C] truncate pr-2">{item.title}</span>
                      <span className="text-[10px] text-black/40 shrink-0">{item.type}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="px-3 py-3 text-xs text-black/40 text-center">
                  No matching records in project
                </p>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => router.push('/settings')}
          title="Platform Settings"
          className="p-1.5 rounded-lg text-[#1C1C1C] hover:bg-black/[0.04] transition-colors cursor-pointer"
        >
          <Sun size={18} strokeWidth={1.6} />
        </button>

        <button
          type="button"
          onClick={() => refreshData()}
          title="Sync Live Data"
          className="p-1.5 rounded-lg text-[#1C1C1C] hover:bg-black/[0.04] transition-colors cursor-pointer"
        >
          <History
            size={18}
            strokeWidth={1.6}
            className={isRefreshing ? 'animate-spin' : ''}
          />
        </button>

        <button
          type="button"
          onClick={() => router.push('/notifications')}
          title="View all notifications"
          aria-label="View all notifications"
          className={`relative p-1.5 rounded-lg text-[#1C1C1C] transition-colors cursor-pointer ${
            pathname === '/notifications' ? 'bg-black/[0.06]' : 'hover:bg-black/[0.04]'
          }`}
        >
          <Bell size={18} strokeWidth={1.6} />
          {unreadNotificationsCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#1C1C1C]" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleRightPanel}
          title="Toggle activity sidebar"
          className="p-1.5 rounded-lg text-[#1C1C1C] hover:bg-black/[0.04] transition-colors cursor-pointer"
        >
          <PanelRight size={18} strokeWidth={1.6} />
        </button>
      </div>
    </header>
  );
}
