'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Mail,
  Globe,
  ShieldCheck,
  Ban,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  MapPin,
  Ticket,
  DollarSign,
  Clock,
  Copy,
  Check,
  UserCheck,
  ChevronRight,
  ZoomIn,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { useAdminData, type AdminEvent } from '@/components/AdminDataContext';
import AvatarLightbox, { type LightboxProfile } from '@/components/AvatarLightbox';

interface DetailedUser {
  _id?: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  username?: string;
  email: string;
  role: string;
  country?: string;
  phone?: string;
  phoneNumber?: string;
  tZone?: string;
  bio?: string;
  organization?: string;
  company?: string;
  avatar?: string;
  isVerified?: boolean;
  isWaitlisted?: boolean;
  status?: string;
  isBlocked?: boolean;
  createdAt?: string;
  updatedAt?: string;
  lastLogin?: string;
}

export default function UserDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;

  const { users: cachedUsers, events: cachedEvents, refreshData } = useAdminData();

  const initialCachedUser = useMemo(
    () => cachedUsers.find((u) => (u._id || u.id) === userId) as DetailedUser | undefined,
    [cachedUsers, userId]
  );

  const [user, setUser] = useState<DetailedUser | null>(initialCachedUser || null);
  const [events, setEvents] = useState<AdminEvent[]>(cachedEvents);
  const [isLoading, setIsLoading] = useState(!initialCachedUser);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [enlargedProfile, setEnlargedProfile] = useState<LightboxProfile | null>(null);

  useEffect(() => {
    let ignore = false;

    const loadUserDetails = async () => {
      try {
        // Attempt direct endpoint first, falling back cleanly to /admin/users list
        const [directRes, listRes, eventsRes] = await Promise.all([
          api.get<unknown>(`/admin/users/${userId}`).catch(() => null),
          api.get<{ users: DetailedUser[] }>('/admin/users').catch(() => ({ users: [] })),
          api.get<{ events: AdminEvent[] }>('/admin/events').catch(() => ({ events: [] })),
        ]);

        if (ignore) return;

        let resolvedUser: DetailedUser | null = null;
        let directEvents: AdminEvent[] | null = null;

        if (directRes && typeof directRes === 'object') {
          const obj = directRes as Record<string, unknown>;
          if (obj.user && typeof obj.user === 'object') {
            resolvedUser = obj.user as DetailedUser;
          } else if (typeof obj.email === 'string') {
            resolvedUser = obj as unknown as DetailedUser;
          }
          if (Array.isArray(obj.events)) {
            directEvents = obj.events as AdminEvent[];
          }
        }

        const fromList = (listRes.users || []).find(
          (u) => (u._id || u.id) === userId
        );

        if (resolvedUser && fromList) {
          resolvedUser = { ...fromList, ...resolvedUser };
        } else if (!resolvedUser && fromList) {
          resolvedUser = fromList;
        }

        const allEvents = Array.isArray(eventsRes.events) ? eventsRes.events : [];
        if (allEvents.length > 0) {
          setEvents(allEvents);
        } else if (directEvents) {
          setEvents(directEvents);
        }

        if (resolvedUser) {
          setUser(resolvedUser);
          setError(null);
        } else if (!initialCachedUser) {
          setError('The requested user profile could not be found in the directory.');
        }
      } catch (err: unknown) {
        if (!ignore && !initialCachedUser) {
          const msg = err instanceof Error ? err.message : 'Failed to load user details.';
          setError(msg);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    if (userId) {
      loadUserDetails();
    }

    return () => {
      ignore = true;
    };
  }, [userId, initialCachedUser]);

  const userEvents = useMemo(() => {
    if (!user) return [];
    const targetId = user._id || user.id || userId;
    const targetEmail = (user.email || '').toLowerCase();

    return events.filter((evt) => {
      if (!evt.owner) return false;
      if (typeof evt.owner === 'string') {
        return evt.owner === targetId;
      }
      const ownerIdMatch = evt.owner._id && evt.owner._id === targetId;
      const ownerEmailMatch =
        targetEmail && evt.owner.email && evt.owner.email.toLowerCase() === targetEmail;
      return Boolean(ownerIdMatch || ownerEmailMatch);
    });
  }, [events, user, userId]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3200);
  };

  const handleCopy = (value: string, field: string) => {
    navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleToggleRole = async () => {
    if (!user) return;
    const id = user._id || user.id || userId;
    const newRole = user.role?.toLowerCase() === 'admin' ? 'user' : 'admin';

    try {
      setActionLoading('role');
      await api.request(`/admin/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      });
      setUser((prev) => (prev ? { ...prev, role: newRole } : prev));
      showToast('success', `User role updated to ${newRole.toUpperCase()}.`);
      refreshData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update user role.';
      showToast('error', msg);
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleStatus = async () => {
    if (!user) return;
    const id = user._id || user.id || userId;
    const isBlocked = user.status?.toLowerCase() === 'blocked' || user.isBlocked === true;
    const newStatus = isBlocked ? 'active' : 'blocked';

    try {
      setActionLoading('status');
      await api.request(`/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setUser((prev) =>
        prev ? { ...prev, status: newStatus, isBlocked: newStatus === 'blocked' } : prev
      );
      showToast('success', `Account marked as ${newStatus}.`);
      refreshData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update account status.';
      showToast('error', msg);
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveWaitlist = async () => {
    if (!user) return;
    const id = user._id || user.id || userId;
    try {
      setActionLoading('waitlist');
      await api.post(`/admin/waitlist/approve/${id}`, {});
      setUser((prev) => (prev ? { ...prev, isWaitlisted: false } : prev));
      showToast('success', 'User waitlist access approved.');
      refreshData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to approve waitlist access.';
      showToast('error', msg);
    } finally {
      setActionLoading(null);
    }
  };

  if (isLoading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-[#1C1C1C]" size={28} strokeWidth={1.75} />
        <p className="text-xs text-black/40">Loading user profile…</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-4 border border-rose-100">
          <AlertCircle size={28} />
        </div>
        <h2 className="text-lg font-bold text-[#1C1C1C] mb-1">User Profile Not Found</h2>
        <p className="text-xs text-black/50 mb-6 max-w-sm">
          {error || 'The requested user record could not be located.'}
        </p>
        <Link
          href="/users"
          className="bg-[#1C1C1C] text-white px-5 py-2.5 rounded-xl font-semibold text-xs inline-flex items-center gap-2 hover:bg-black/85 transition-colors"
        >
          <ArrowLeft size={15} />
          <span>Back to User Directory</span>
        </Link>
      </div>
    );
  }

  const resolvedId = user._id || user.id || userId;
  const fullName =
    `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
    user.name ||
    user.username ||
    'Platform User';
  const isAdmin = user.role?.toLowerCase() === 'admin';
  const isBlocked = user.status?.toLowerCase() === 'blocked' || user.isBlocked === true;
  const phoneDisplay = user.phone || user.phoneNumber;
  const orgDisplay = user.organization || user.company;

  const totalTicketsHosted = userEvents.reduce((sum, e) => sum + (e.tickets_sold || 0), 0);
  const totalRevenueHosted = userEvents.reduce((sum, e) => sum + (e.total_revenue || 0), 0);

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Verified Member';

  const lastUpdatedDate =
    user.lastLogin || user.updatedAt
      ? new Date((user.lastLogin || user.updatedAt) as string).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : joinedDate;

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

      {/* Top Navigation & Quick Actions Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push('/users')}
            className="p-2 rounded-xl bg-[#F7F9FB] hover:bg-black/[0.06] text-[#1C1C1C] transition-colors cursor-pointer"
            aria-label="Back to users"
          >
            <ArrowLeft size={17} strokeWidth={1.75} />
          </button>

          <div>
            <div className="flex items-center gap-2 text-xs text-black/40">
              <Link href="/users" className="hover:text-[#1C1C1C] transition-colors">
                Users
              </Link>
              <span>/</span>
              <span className="text-[#1C1C1C] font-medium truncate max-w-[220px]">{fullName}</span>
            </div>
            <div className="flex items-center gap-2.5 mt-0.5 flex-wrap">
              <h1 className="text-lg sm:text-xl font-semibold text-[#1C1C1C] tracking-tight">
                {fullName}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                  isBlocked
                    ? 'bg-rose-50 text-rose-700 border border-rose-200/70'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                }`}
              >
                {isBlocked ? 'Blocked' : 'Active'}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                  isAdmin
                    ? 'bg-[#FFF1E6] text-orange-700'
                    : 'bg-black/[0.05] text-black/70'
                }`}
              >
                {user.role || 'User'}
              </span>
            </div>
          </div>
        </div>

        {/* Administrative Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <a
            href={`mailto:${user.email}`}
            className="px-3.5 py-2 rounded-xl bg-[#F7F9FB] hover:bg-black/[0.06] text-xs font-medium text-[#1C1C1C] transition-colors inline-flex items-center gap-1.5"
          >
            <Mail size={14} strokeWidth={1.75} />
            <span>Email</span>
          </a>

          {user.isWaitlisted && (
            <button
              type="button"
              disabled={actionLoading === 'waitlist'}
              onClick={handleApproveWaitlist}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {actionLoading === 'waitlist' ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <UserCheck size={14} />
              )}
              <span>Approve Waitlist</span>
            </button>
          )}

          <button
            type="button"
            disabled={actionLoading === 'role'}
            onClick={handleToggleRole}
            className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {actionLoading === 'role' ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <ShieldCheck size={14} />
            )}
            <span>{isAdmin ? 'Demote to User' : 'Make Admin'}</span>
          </button>

          <button
            type="button"
            disabled={actionLoading === 'status'}
            onClick={handleToggleStatus}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 border ${
              isBlocked
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
            }`}
          >
            {actionLoading === 'status' ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Ban size={14} />
            )}
            <span>{isBlocked ? 'Unblock Account' : 'Block Account'}</span>
          </button>
        </div>
      </div>

      {/* Top Pastel KPI Cards (Matching Dashboard Design) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-[#EDEEFC] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Events Organized</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
              {userEvents.length}
            </span>
            <Calendar size={16} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>

        <div className="bg-[#E6F1FD] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Tickets Distributed</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
              {totalTicketsHosted.toLocaleString()}
            </span>
            <Ticket size={16} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>

        <div className="bg-[#EDEEFC] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Event Gross Volume</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
              ${totalRevenueHosted.toLocaleString()}
            </span>
            <DollarSign size={16} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>

        <div className="bg-[#E6F1FD] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Verification</p>
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-[#1C1C1C]">
              {user.isVerified !== false ? 'Verified' : 'Unverified'}
            </span>
            <CheckCircle2 size={16} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>
      </div>

      {/* Main Content Grid: Profile Overview & Organized Events */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Left Column: Profile & Account Metadata */}
        <div className="xl:col-span-1 bg-[#F7F9FB] rounded-2xl p-6 space-y-6 h-fit">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() =>
                setEnlargedProfile({
                  src: user.avatar,
                  name: fullName,
                  subtitle: user.email,
                  badge: user.role || 'User',
                })
              }
              title="Click to enlarge profile image"
              className="relative group shrink-0 rounded-2xl overflow-hidden cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-orange-500/40"
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={fullName}
                  className="w-16 h-16 rounded-2xl object-cover ring-1 ring-black/[0.08] group-hover:scale-105 transition-transform duration-200"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#FFF1E6] text-orange-600 text-xl font-semibold flex items-center justify-center">
                  {fullName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                <ZoomIn size={16} />
              </span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-semibold text-[#1C1C1C] truncate">{fullName}</h2>
                {user.isVerified && (
                  <CheckCircle2 size={14} className="text-blue-600 shrink-0" />
                )}
              </div>
              <p className="text-xs text-black/50 truncate mt-0.5">{user.email}</p>
              <p className="text-[11px] text-black/40 mt-1">Joined {joinedDate}</p>
            </div>
          </div>

          {user.bio && (
            <div className="pt-4 border-t border-black/[0.06]">
              <p className="text-[11px] text-black/40 mb-1">Bio</p>
              <p className="text-xs text-[#1C1C1C] leading-relaxed">{user.bio}</p>
            </div>
          )}

          <div className="pt-4 border-t border-black/[0.06] space-y-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-black/40">User ID</span>
              <button
                type="button"
                onClick={() => handleCopy(resolvedId, 'id')}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#1C1C1C] hover:bg-black/[0.04] px-2 py-0.5 rounded-md transition-colors cursor-pointer max-w-[180px]"
                title="Copy User ID"
              >
                <span className="truncate">{resolvedId}</span>
                {copiedField === 'id' ? (
                  <Check size={12} className="text-emerald-600 shrink-0" />
                ) : (
                  <Copy size={12} className="text-black/35 shrink-0" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-black/40">Email</span>
              <button
                type="button"
                onClick={() => handleCopy(user.email, 'email')}
                className="inline-flex items-center gap-1.5 text-[#1C1C1C] hover:bg-black/[0.04] px-2 py-0.5 rounded-md transition-colors cursor-pointer max-w-[200px]"
                title="Copy Email"
              >
                <span className="truncate">{user.email}</span>
                {copiedField === 'email' ? (
                  <Check size={12} className="text-emerald-600 shrink-0" />
                ) : (
                  <Copy size={12} className="text-black/35 shrink-0" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-black/40">Country / Origin</span>
              <span className="inline-flex items-center gap-1.5 text-[#1C1C1C]">
                <Globe size={13} className="text-black/40" />
                <span>{user.country || 'Global'}</span>
              </span>
            </div>

            {phoneDisplay && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-black/40">Phone</span>
                <span className="text-[#1C1C1C]">{phoneDisplay}</span>
              </div>
            )}

            {orgDisplay && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-black/40">Organization</span>
                <span className="text-[#1C1C1C] truncate max-w-[170px]">{orgDisplay}</span>
              </div>
            )}

            {user.tZone && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-black/40">Timezone</span>
                <span className="text-[#1C1C1C]">{user.tZone}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-black/40">Platform Role</span>
              <span className="capitalize text-[#1C1C1C] font-medium">{user.role || 'User'}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-black/40">Waitlist Status</span>
              <span className="text-[#1C1C1C]">
                {user.isWaitlisted ? 'Pending Approval' : 'Approved Access'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-black/40">Last Activity</span>
              <span className="inline-flex items-center gap-1 text-[#1C1C1C]">
                <Clock size={12} className="text-black/40" />
                <span>{lastUpdatedDate}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Events Hosted by This User */}
        <div className="xl:col-span-2 bg-[#F7F9FB] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-semibold text-[#1C1C1C]">
                  Organized Events ({userEvents.length})
                </h3>
                <p className="text-xs text-black/40 mt-0.5">
                  Events created and managed by {fullName}
                </p>
              </div>

              <Link
                href="/events"
                className="text-xs text-black/40 hover:text-[#1C1C1C] transition-colors"
              >
                All Events →
              </Link>
            </div>

            {userEvents.length > 0 ? (
              <div className="space-y-2.5">
                {userEvents.map((evt) => {
                  const evtId = evt._id || evt.id || '';
                  const img = evt.thumbnailImage || evt.image_url;
                  const formattedDate = evt.startDate
                    ? new Date(evt.startDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : 'Scheduled';

                  return (
                    <div
                      key={evtId || evt.title}
                      onClick={() => evtId && router.push(`/events/${evtId}`)}
                      className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-white border border-black/[0.06] hover:border-orange-500/35 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-[#FFF1E6] overflow-hidden shrink-0 flex items-center justify-center text-xs font-semibold text-orange-600">
                          {img ? (
                            <img
                              src={img}
                              alt={evt.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          ) : (
                            evt.title.slice(0, 2).toUpperCase()
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1C1C1C] truncate group-hover:underline">
                            {evt.title}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-black/40 mt-0.5 flex-wrap">
                            <span className="capitalize">{evt.category || 'Event'}</span>
                            <span>•</span>
                            <span>{formattedDate}</span>
                            {evt.location && (
                              <>
                                <span>•</span>
                                <span className="inline-flex items-center gap-0.5 truncate max-w-[160px]">
                                  <MapPin size={10} />
                                  {evt.location}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right hidden sm:block">
                          <p className="text-xs font-semibold text-[#1C1C1C] tabular-nums">
                            {evt.tickets_sold ?? 0} tickets
                          </p>
                          <p className="text-[11px] text-black/40 tabular-nums">
                            ${(evt.total_revenue ?? 0).toLocaleString()}
                          </p>
                        </div>

                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold capitalize bg-[#E6F1FD] text-[#1C1C1C]">
                          {evt.status || 'Active'}
                        </span>

                        <ChevronRight
                          size={15}
                          className="text-black/30 group-hover:text-[#1C1C1C] transition-colors"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-16 px-4 text-center rounded-2xl bg-white border border-black/[0.05]">
                <Calendar size={22} strokeWidth={1.5} className="mx-auto text-black/30 mb-2" />
                <p className="text-xs font-medium text-[#1C1C1C]">No organized events yet</p>
                <p className="text-[11px] text-black/40 mt-1">
                  This user has not published any events under their organizer account.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enlarged Profile Photo Lightbox */}
      <AvatarLightbox
        profile={enlargedProfile}
        onClose={() => setEnlargedProfile(null)}
      />
    </div>
  );
}
