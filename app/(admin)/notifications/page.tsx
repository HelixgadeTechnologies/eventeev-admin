'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  Search,
  CheckCheck,
  Clock,
  User,
  Calendar,
  Ticket,
  Gamepad2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  ChevronRight,
  Circle,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  useAdminData,
  type NotificationCategory,
  type ProjectNotification,
} from '@/components/AdminDataContext';

type FilterTab = 'All' | 'Unread' | NotificationCategory;

const CATEGORY_STYLES: Record<
  NotificationCategory,
  { icon: typeof Bell; iconBg: string; pillBg: string }
> = {
  Waitlist: {
    icon: Clock,
    iconBg: 'bg-[#E3F5FF]',
    pillBg: 'bg-[#E3F5FF] text-[#1C1C1C]',
  },
  Users: {
    icon: User,
    iconBg: 'bg-[#EDEEFC]',
    pillBg: 'bg-[#EDEEFC] text-[#1C1C1C]',
  },
  Events: {
    icon: Calendar,
    iconBg: 'bg-[#E6F1FD]',
    pillBg: 'bg-[#E6F1FD] text-[#1C1C1C]',
  },
  Revenue: {
    icon: Ticket,
    iconBg: 'bg-[#E2F5EA]',
    pillBg: 'bg-[#E2F5EA] text-[#1C1C1C]',
  },
  Games: {
    icon: Gamepad2,
    iconBg: 'bg-[#F2ECF9]',
    pillBg: 'bg-[#F2ECF9] text-[#1C1C1C]',
  },
};

export default function NotificationsPage() {
  const router = useRouter();
  const {
    notifications,
    readNotificationIds,
    unreadNotificationsCount,
    markNotificationRead,
    toggleNotificationRead,
    markAllNotificationsRead,
    approveWaitlistApplicant,
    isLoading,
    isRefreshing,
    refreshData,
  } = useAdminData();

  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const handleOpenNotification = (item: ProjectNotification) => {
    markNotificationRead(item.id);
    router.push(item.href);
  };

  const handleQuickApprove = async (e: React.MouseEvent, waitlistId: string, notifId: string) => {
    e.stopPropagation();
    try {
      setApprovingId(waitlistId);
      await approveWaitlistApplicant(waitlistId);
      markNotificationRead(notifId);
      showToast('success', 'Waitlist applicant approved and invited!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to approve applicant.';
      showToast('error', msg);
    } finally {
      setApprovingId(null);
    }
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<FilterTab, number> = {
      All: notifications.length,
      Unread: unreadNotificationsCount,
      Waitlist: 0,
      Users: 0,
      Events: 0,
      Revenue: 0,
      Games: 0,
    };
    notifications.forEach((n) => {
      counts[n.category] += 1;
    });
    return counts;
  }, [notifications, unreadNotificationsCount]);

  const filteredNotifications = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return notifications.filter((item) => {
      const isUnread = !readNotificationIds.has(item.id);
      if (activeTab === 'Unread' && !isUnread) return false;
      if (
        activeTab !== 'All' &&
        activeTab !== 'Unread' &&
        item.category !== activeTab
      ) {
        return false;
      }

      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [notifications, readNotificationIds, activeTab, searchTerm]);

  if (isLoading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-[#1C1C1C]" size={26} strokeWidth={1.75} />
        <p className="text-xs text-black/40">Loading notifications…</p>
      </div>
    );
  }

  const tabs: FilterTab[] = ['All', 'Unread', 'Waitlist', 'Users', 'Events', 'Revenue', 'Games'];

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-200">
      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`fixed top-20 right-8 z-50 px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2.5 text-xs font-semibold border ${
              toast.type === 'error'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-2 hover:opacity-70 cursor-pointer"
            >
              <X size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-sm font-semibold text-[#1C1C1C]">Notifications</h1>
          <p className="text-xs text-black/40 mt-0.5">
            {unreadNotificationsCount > 0
              ? `${unreadNotificationsCount} unread notification${unreadNotificationsCount === 1 ? '' : 's'} across platform activity`
              : 'All platform notifications are up to date'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refreshData()}
            disabled={isRefreshing}
            className="px-3.5 py-2 rounded-xl bg-[#F7F9FB] hover:bg-black/[0.06] text-xs font-medium text-[#1C1C1C] transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
            <span>{isRefreshing ? 'Syncing…' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              markAllNotificationsRead();
              showToast('success', 'All notifications marked as read.');
            }}
            disabled={unreadNotificationsCount === 0}
            className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <CheckCheck size={14} />
            <span>Mark all as read</span>
          </button>
        </div>
      </div>

      {/* Row 1: 4 Pastel KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div
          onClick={() => setActiveTab('All')}
          className="bg-[#EDEEFC] rounded-2xl p-5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <p className="text-xs text-[#1C1C1C] mb-2">All Notifications</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
              {categoryCounts.All}
            </span>
            <Bell size={16} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('Unread')}
          className="bg-[#E6F1FD] rounded-2xl p-5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <p className="text-xs text-[#1C1C1C] mb-2">Unread</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
              {categoryCounts.Unread}
            </span>
            <Circle size={15} strokeWidth={2} className="text-black/50" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('Waitlist')}
          className="bg-[#FFF1E6] rounded-2xl p-5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <p className="text-xs text-[#1C1C1C] mb-2">Waitlist Requests</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-orange-600 tabular-nums">
              {categoryCounts.Waitlist}
            </span>
            <Clock size={16} strokeWidth={1.6} className="text-orange-500" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('Events')}
          className="bg-[#E6F1FD] rounded-2xl p-5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <p className="text-xs text-[#1C1C1C] mb-2">Events & Revenue</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
              {categoryCounts.Events + categoryCounts.Revenue}
            </span>
            <Calendar size={16} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-[#F7F9FB] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 flex-wrap">
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-orange-600 text-white font-medium'
                    : 'text-black/60 hover:text-[#1C1C1C] hover:bg-black/[0.04]'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                    isActive ? 'bg-white/20 text-white' : 'bg-black/[0.06] text-black/60'
                  }`}
                >
                  {categoryCounts[tab]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35 pointer-events-none"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter notifications…"
            className="w-full bg-white border border-black/[0.06] focus:border-black/[0.2] rounded-xl py-2 pl-8 pr-3 text-xs text-[#1C1C1C] placeholder:text-black/30 outline-none transition-colors"
          />
        </div>
      </div>

      {/* Full Notifications List */}
      <div className="bg-[#F7F9FB] rounded-2xl p-4 sm:p-6">
        {filteredNotifications.length > 0 ? (
          <div className="space-y-2.5">
            {filteredNotifications.map((item) => {
              const isRead = readNotificationIds.has(item.id);
              const meta = CATEGORY_STYLES[item.category];
              const Icon = meta.icon;

              return (
                <div
                  key={item.id}
                  onClick={() => handleOpenNotification(item)}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border transition-all cursor-pointer group ${
                    isRead
                      ? 'bg-white/75 border-black/[0.04] hover:bg-white hover:border-black/[0.12]'
                      : 'bg-white border-black/[0.09] hover:border-black/[0.2]'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    {/* Unread indicator + Icon or Thumbnail */}
                    <div className="relative shrink-0 mt-0.5">
                      {item.avatar ? (
                        <img
                          src={item.avatar}
                          alt={item.title}
                          className="w-9 h-9 rounded-xl object-cover ring-1 ring-black/[0.06]"
                        />
                      ) : (
                        <div
                          className={`w-9 h-9 rounded-xl ${meta.iconBg} flex items-center justify-center`}
                        >
                          <Icon size={16} strokeWidth={1.75} className="text-[#1C1C1C]" />
                        </div>
                      )}

                      {!isRead && (
                        <span
                          title="Unread"
                          className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-orange-500 ring-2 ring-white"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p
                          className={`text-xs truncate group-hover:underline ${
                            isRead
                              ? 'font-medium text-black/75'
                              : 'font-semibold text-[#1C1C1C]'
                          }`}
                        >
                          {item.title}
                        </p>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${meta.pillBg}`}
                        >
                          {item.category}
                        </span>
                      </div>

                      <p className="text-xs text-black/50 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                      <p className="text-[11px] text-black/35 mt-1">{item.displayTime}</p>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div
                    className="flex items-center gap-2 shrink-0 self-end sm:self-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {item.actionWaitlistId && (
                      <button
                        type="button"
                        disabled={approvingId === item.actionWaitlistId}
                        onClick={(e) =>
                          handleQuickApprove(e, item.actionWaitlistId as string, item.id)
                        }
                        className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {approvingId === item.actionWaitlistId ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={12} />
                        )}
                        <span>Approve</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleNotificationRead(item.id)}
                      title={isRead ? 'Mark as unread' : 'Mark as read'}
                      className="px-2.5 py-1.5 rounded-xl bg-[#F7F9FB] hover:bg-black/[0.06] text-[11px] text-black/60 hover:text-[#1C1C1C] transition-colors cursor-pointer"
                    >
                      {isRead ? 'Mark unread' : 'Mark read'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenNotification(item)}
                      aria-label="Open destination"
                      className="p-1.5 rounded-xl text-black/35 hover:text-[#1C1C1C] hover:bg-black/[0.04] transition-colors cursor-pointer"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-16 text-center rounded-2xl bg-white border border-black/[0.05]">
            <Bell size={22} strokeWidth={1.5} className="mx-auto text-black/30 mb-2" />
            <p className="text-xs font-medium text-[#1C1C1C]">No notifications match this filter</p>
            <p className="text-[11px] text-black/40 mt-1">
              Try switching to &ldquo;All&rdquo; or clearing your search query.
            </p>
            {activeTab !== 'All' || searchTerm ? (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('All');
                  setSearchTerm('');
                }}
                className="mt-3 px-3.5 py-1.5 rounded-xl bg-[#1C1C1C] text-white text-xs font-medium hover:bg-black/85 transition-colors cursor-pointer"
              >
                Reset Filter
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
