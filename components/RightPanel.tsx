'use client';

import Link from 'next/link';
import { Bug, User, Radio, Ticket, X } from 'lucide-react';
import { useAdminData } from './AdminDataContext';

interface RightPanelProps {
  desktopOpen: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function formatRelativeDate(dateStr?: string, fallback = 'Today, 11:59 AM'): string {
  if (!dateStr) return fallback;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return fallback;

  const diffMs = Date.now() - parsed.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins >= 0 && diffMins < 5) return 'Just now';
  if (diffMins >= 5 && diffMins < 60) return `${diffMins} minutes ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours >= 1 && diffHours < 24) return `${diffHours} hours ago`;

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const AVATAR_TONES = [
  'bg-[#FFF1E6] text-orange-700',
  'bg-[#E6F1FD] text-[#1C1C1C]',
  'bg-[#EDEEFC] text-[#1C1C1C]',
  'bg-[#FFF1E6] text-orange-700',
  'bg-[#E2F5EA] text-[#1C1C1C]',
  'bg-[#EAF2F8] text-[#1C1C1C]',
];

export default function RightPanel({
  desktopOpen,
  mobileOpen,
  onCloseMobile,
}: RightPanelProps) {
  const { stats, revenue, events, users, waitlist, quizzes } = useAdminData();

  const totalEvents = events.length || stats?.events?.total || 9;
  const totalUsers = users.length || stats?.users?.total || 12;
  const verifiedTickets = revenue?.verifiedTickets ?? stats?.attendees?.total ?? 24;
  const grossAmount = revenue?.totalAmount ?? 2600;

  const latestWaitlist = waitlist[0];
  const latestUser = users[0];
  const latestEvent = events[0];

  const notifications = [
    {
      id: 'notif-waitlist',
      icon: Bug,
      iconBg: 'bg-[#FFF1E6] text-orange-600',
      title:
        waitlist.length > 0
          ? `${waitlist.length} waitlist applicants awaiting review.`
          : 'Waitlist queue synchronized.',
      time: formatRelativeDate(latestWaitlist?.createdAt, 'Just now'),
      href: '/waitlist',
    },
    {
      id: 'notif-user',
      icon: User,
      iconBg: 'bg-[#F2F4F7]',
      title: latestUser
        ? `${`${latestUser.firstName || ''} ${latestUser.lastName || ''}`.trim() || latestUser.name || 'New user'} registered.`
        : `${totalUsers} platform users registered.`,
      time: formatRelativeDate(latestUser?.createdAt, '59 minutes ago'),
      href: '/users',
    },
    {
      id: 'notif-tickets',
      icon: Ticket,
      iconBg: 'bg-[#FFF1E6] text-orange-600',
      title: `${verifiedTickets} tickets verified ($${grossAmount.toLocaleString()}).`,
      time: '12 hours ago',
      href: '/revenue',
    },
    {
      id: 'notif-events',
      icon: Radio,
      iconBg: 'bg-[#EDEEFC]',
      title: latestEvent
        ? `Live event: ${latestEvent.title}`
        : `${totalEvents} events active in registry.`,
      time: formatRelativeDate(latestEvent?.createdAt || latestEvent?.startDate, 'Today, 11:59 AM'),
      href: '/events',
    },
  ];

  // Build real activities list from events, waitlist, quizzes, and users
  const rawActivities: {
    id: string;
    title: string;
    time: string;
    image?: string;
    initials: string;
    href: string;
  }[] = [];

  events.slice(0, 2).forEach((evt, idx) => {
    rawActivities.push({
      id: `act-evt-${evt._id || evt.id || idx}`,
      title: `Event synced: ${evt.title}`,
      time: formatRelativeDate(evt.createdAt || evt.startDate, idx === 0 ? 'Just now' : '59 minutes ago'),
      image: evt.thumbnailImage || evt.image_url,
      initials: (evt.title || 'EV').slice(0, 2).toUpperCase(),
      href: evt._id || evt.id ? `/events/${evt._id || evt.id}` : '/events',
    });
  });

  waitlist.slice(0, 2).forEach((wl, idx) => {
    const fullName = `${wl.firstName || ''} ${wl.lastName || ''}`.trim() || wl.name || wl.email;
    rawActivities.push({
      id: `act-wl-${wl._id || wl.id || idx}`,
      title: `${fullName} requested access.`,
      time: formatRelativeDate(wl.createdAt || wl.signUpDate, '12 hours ago'),
      initials: fullName.charAt(0).toUpperCase(),
      href: '/waitlist',
    });
  });

  quizzes.slice(0, 2).forEach((qz, idx) => {
    rawActivities.push({
      id: `act-qz-${qz._id || idx}`,
      title: `Published quiz: ${qz.title}`,
      time: formatRelativeDate(qz.createdAt, 'Today, 11:59 AM'),
      image: qz.thumbnail,
      initials: (qz.title || 'QZ').slice(0, 2).toUpperCase(),
      href: '/games',
    });
  });

  if (rawActivities.length === 0) {
    rawActivities.push(
      {
        id: 'fallback-1',
        title: `Synced ${totalEvents} events in registry.`,
        time: 'Just now',
        initials: 'EV',
        href: '/events',
      },
      {
        id: 'fallback-2',
        title: `Verified ${verifiedTickets} attendee check-ins.`,
        time: '59 minutes ago',
        initials: 'TK',
        href: '/revenue',
      },
      {
        id: 'fallback-3',
        title: `Updated ${totalUsers} user directory profiles.`,
        time: '12 hours ago',
        initials: 'US',
        href: '/users',
      },
      {
        id: 'fallback-4',
        title: 'Revenue potential ledger audited.',
        time: 'Today, 11:59 AM',
        initials: 'RV',
        href: '/revenue',
      }
    );
  }

  const activities = rawActivities.slice(0, 5);

  // Build contacts from real users, event owners, and waitlist entries
  const contactMap = new Map<
    string,
    { id: string; name: string; avatar?: string; href: string }
  >();

  users.forEach((u) => {
    const fullName =
      `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.name || u.email.split('@')[0];
    const key = u.email || fullName;
    const uid = u._id || u.id;
    if (!contactMap.has(key)) {
      contactMap.set(key, {
        id: uid || key,
        name: fullName,
        avatar: u.avatar,
        href: uid ? `/users/${uid}` : '/users',
      });
    }
  });

  events.forEach((e) => {
    if (typeof e.owner === 'object' && e.owner !== null) {
      const fullName = `${e.owner.firstName || ''} ${e.owner.lastName || ''}`.trim();
      const key = e.owner.email || fullName;
      if (fullName && key && !contactMap.has(key)) {
        contactMap.set(key, {
          id: e.owner._id || key,
          name: fullName,
          href: e.owner._id ? `/users/${e.owner._id}` : '/users',
        });
      }
    }
  });

  waitlist.forEach((w) => {
    const fullName =
      `${w.firstName || ''} ${w.lastName || ''}`.trim() || w.name || w.email.split('@')[0];
    const key = w.email || fullName;
    if (!contactMap.has(key)) {
      contactMap.set(key, {
        id: w._id || w.id || key,
        name: fullName,
        href: '/waitlist',
      });
    }
  });

  const contacts = Array.from(contactMap.values()).slice(0, 6);

  return (
    <>
      {/* Mobile / Tablet Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/20 backdrop-blur-[1px] z-40 xl:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 right-0 z-50 w-[280px] bg-white border-l border-black/[0.08] p-6 overflow-y-auto transition-transform duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        } ${desktopOpen ? 'xl:translate-x-0' : 'xl:translate-x-full'}`}
      >
        <div className="flex items-center justify-between xl:hidden mb-4">
          <span className="text-xs text-black/40">Activity Panel</span>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1 rounded-lg text-black/40 hover:text-[#1C1C1C] hover:bg-black/[0.04]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-7">
          {/* Notifications */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-[#1C1C1C]">Notifications</h3>
              <Link
                href="/notifications"
                className="text-[11px] text-orange-600 hover:text-orange-700 font-medium transition-colors"
              >
                All
              </Link>
            </div>
            <div className="space-y-3.5">
              {notifications.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="flex items-start gap-3 group"
                  >
                    <div
                      className={`w-6 h-6 rounded-lg ${item.iconBg} flex items-center justify-center shrink-0 mt-0.5`}
                    >
                      <Icon size={13} strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-normal text-[#1C1C1C] truncate group-hover:text-orange-600 transition-colors">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-black/40 mt-0.5">{item.time}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Activities */}
          <div>
            <h3 className="text-sm font-semibold text-[#1C1C1C] mb-4">Activities</h3>
            <div className="space-y-3.5">
              {activities.map((act, index) => (
                <Link
                  key={act.id}
                  href={act.href}
                  className="relative flex items-start gap-3 group"
                >
                  {index < activities.length - 1 && (
                    <span className="absolute left-3 top-7 bottom-[-10px] w-px bg-black/[0.08]" />
                  )}
                  {act.image ? (
                    <img
                      src={act.image}
                      alt={act.title}
                      className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5"
                    />
                  ) : (
                    <div
                      className={`w-6 h-6 rounded-full text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5 ${
                        AVATAR_TONES[index % AVATAR_TONES.length]
                      }`}
                    >
                      {act.initials}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-normal text-[#1C1C1C] truncate group-hover:underline">
                      {act.title}
                    </p>
                    <p className="text-[11px] text-black/40 mt-0.5">{act.time}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Contacts */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-[#1C1C1C]">Contacts</h3>
              {contacts.length > 0 && (
                <Link
                  href="/users"
                  className="text-[11px] text-orange-600 hover:text-orange-700 font-medium"
                >
                  All
                </Link>
              )}
            </div>

            <div className="space-y-3">
              {contacts.length > 0 ? (
                contacts.map((person, index) => (
                  <Link
                    key={person.id}
                    href={person.href}
                    className="flex items-center gap-3 py-0.5 group"
                  >
                    {person.avatar ? (
                      <img
                        src={person.avatar}
                        alt={person.name}
                        className="w-6 h-6 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div
                        className={`w-6 h-6 rounded-full text-[10px] font-semibold flex items-center justify-center shrink-0 ${
                          AVATAR_TONES[index % AVATAR_TONES.length]
                        }`}
                      >
                        {person.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="text-xs font-normal text-[#1C1C1C] truncate group-hover:underline">
                      {person.name}
                    </span>
                  </Link>
                ))
              ) : (
                <Link
                  href="/users"
                  className="text-xs text-black/40 hover:text-[#1C1C1C] block"
                >
                  Open User Directory →
                </Link>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
