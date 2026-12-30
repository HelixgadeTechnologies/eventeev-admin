'use client';

import { useState, useEffect } from 'react';
import {
  UserCheck,
  Search,
  X,
  Calendar,
  Clock,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Globe,
  Download,
  CheckCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';

interface WaitlistEntry {
  _id?: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email: string;
  country?: string;
  tZone?: string;
  isVerified?: boolean;
  role?: string;
  createdAt?: string;
  signUpDate?: string;
}

export default function WaitlistManagementPage() {
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchWaitlist = async (showLoading = false) => {
    try {
      if (showLoading) setIsLoading(true);
      const data = await api.get<WaitlistEntry[]>('/admin/waitlist');
      setWaitlist(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      console.error('Fetch Waitlist Error:', err);
      const message = err instanceof Error ? err.message : 'Failed to load waitlist.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    const loadWaitlist = async () => {
      try {
        const data = await api.get<WaitlistEntry[]>('/admin/waitlist');
        if (!ignore) {
          setWaitlist(Array.isArray(data) ? data : []);
        }
      } catch (err: unknown) {
        console.error('Fetch Waitlist Error:', err);
        if (!ignore) {
          const message = err instanceof Error ? err.message : 'Failed to load waitlist.';
          setError(message);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    loadWaitlist();
    return () => {
      ignore = true;
    };
  }, []);

  const handleApproveUser = async (id: string) => {
    try {
      setActionLoading(`approve-${id}`);
      await api.post(`/admin/waitlist/approve/${id}`, {});
      setSuccess('Applicant approved! Platform invitation sent.');
      setWaitlist((prev) => prev.filter((item) => (item._id || item.id) !== id));
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to approve applicant.';
      setError(message);
      setTimeout(() => setError(null), 3000);
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveAll = async () => {
    if (
      !confirm(
        `Are you sure you want to approve all ${filteredWaitlist.length} applicants currently displayed?`
      )
    )
      return;

    try {
      setActionLoading('batch');
      for (const item of filteredWaitlist) {
        const id = item._id || item.id;
        if (id) {
          await api.post(`/admin/waitlist/approve/${id}`, {}).catch(() => {});
        }
      }
      setSuccess(`Approved ${filteredWaitlist.length} applicants.`);
      fetchWaitlist(true);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Batch approval failed.';
      setError(message);
      setTimeout(() => setError(null), 3000);
    } finally {
      setActionLoading(null);
    }
  };

  const handleExportCSV = () => {
    const headers = ['First Name', 'Last Name', 'Email', 'Country', 'Requested Date'];
    const rows = filteredWaitlist.map((u) => [
      `"${u.firstName || ''}"`,
      `"${u.lastName || ''}"`,
      `"${u.email}"`,
      `"${u.country || 'Global'}"`,
      `"${u.createdAt ? new Date(u.createdAt).toISOString() : ''}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `eventeev_waitlist_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredWaitlist = waitlist.filter((entry) => {
    const fullName =
      `${entry.firstName || ''} ${entry.lastName || ''}`.trim() || entry.name || '';
    const email = entry.email || '';
    const country = entry.country || '';

    return (
      fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      country.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const distinctCountries = Array.from(
    new Set(waitlist.map((w) => w.country).filter(Boolean) as string[])
  );
  const countriesSummary =
    distinctCountries.length > 0 ? distinctCountries.slice(0, 3).join(', ') : 'Nigeria, US, ID';

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-200">
      {/* Notifications Toast */}
      <AnimatePresence>
        {(error || success) && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`fixed top-20 right-8 z-50 px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2.5 font-semibold text-xs border ${
              error
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            {error ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            <span>{error || success}</span>
            <button
              onClick={() => {
                setError(null);
                setSuccess(null);
              }}
              className="ml-2 hover:opacity-70 cursor-pointer"
            >
              <X size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header */}
      <div>
        <h1 className="text-sm font-semibold text-[#1C1C1C]">Waitlist Approvals</h1>
        <p className="text-xs text-black/40 mt-0.5">
          Review pending platform access requests and send organizer invitations
        </p>
      </div>

      {/* Pastel KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-[#FFF1E6] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Queue Total</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-orange-600 tabular-nums">
              {waitlist.length}
            </span>
            <Clock size={16} strokeWidth={1.6} className="text-orange-500" />
          </div>
        </div>

        <div className="bg-[#E6F1FD] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Approved Platform Users</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">12</span>
            <UserCheck size={16} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>

        <div className="bg-[#EDEEFC] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Geographic Spread</p>
          <div className="flex items-center justify-between gap-2">
            <span className="text-base font-semibold text-[#1C1C1C] truncate">
              {countriesSummary}
            </span>
            <Globe size={16} strokeWidth={1.6} className="text-black/50 shrink-0" />
          </div>
        </div>
      </div>

      {/* Search and Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#F7F9FB] p-4 rounded-2xl">
        <div className="relative w-full sm:max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35"
            size={14}
          />
          <input
            type="text"
            placeholder="Search by name, email, or country…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl py-2 pl-8 pr-4 text-xs text-[#1C1C1C] placeholder:text-black/30 outline-none transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={handleExportCSV}
            disabled={filteredWaitlist.length === 0}
            className="px-3.5 py-2 rounded-xl bg-white border border-black/[0.06] hover:bg-black/[0.03] text-xs font-medium text-[#1C1C1C] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download size={13} className="text-black/45" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleApproveAll}
            disabled={actionLoading === 'batch' || filteredWaitlist.length === 0}
            className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {actionLoading === 'batch' ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <CheckCheck size={14} />
            )}
            <span>Approve All ({filteredWaitlist.length})</span>
          </button>
        </div>
      </div>

      {/* Waitlist Queue Table */}
      <div className="bg-[#F7F9FB] rounded-2xl p-4 sm:p-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="animate-spin text-orange-500" size={28} strokeWidth={1.75} />
            <p className="text-xs text-black/40">Fetching waitlist registry…</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-black/[0.05] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-black/[0.06]">
                    <th className="px-5 py-3.5 text-xs font-medium text-black/40">Applicant</th>
                    <th className="px-5 py-3.5 text-xs font-medium text-black/40">Country</th>
                    <th className="px-5 py-3.5 text-xs font-medium text-black/40">
                      Application Date
                    </th>
                    <th className="px-5 py-3.5 text-xs font-medium text-black/40 text-center">
                      Status
                    </th>
                    <th className="px-5 py-3.5 text-xs font-medium text-black/40 text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05]">
                  {filteredWaitlist.length > 0 ? (
                    filteredWaitlist.map((item) => {
                      const itemId = item._id || item.id || '';
                      const fullName = item.firstName
                        ? `${item.firstName} ${item.lastName || ''}`.trim()
                        : item.name || 'Applicant';

                      return (
                        <tr
                          key={itemId}
                          className="hover:bg-[#F7F9FB] transition-colors group"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-[#FFF1E6] text-orange-600 font-semibold text-xs flex items-center justify-center">
                                {fullName.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-[#1C1C1C] group-hover:text-orange-600 transition-colors">
                                  {fullName}
                                </p>
                                <p className="text-[11px] text-black/40">{item.email}</p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-1.5 text-xs text-[#1C1C1C]">
                              <Globe size={13} className="text-black/35" />
                              <span>{item.country || 'Global'}</span>
                            </div>
                          </td>

                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-1.5 text-xs text-black/60">
                              <Calendar size={13} className="text-black/35" />
                              <span>
                                {item.createdAt
                                  ? new Date(item.createdAt).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric',
                                    })
                                  : 'Recent'}
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-3.5 text-center">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#FFF1E6] text-orange-700 inline-flex items-center gap-1">
                              <Clock size={11} />
                              Pending Review
                            </span>
                          </td>

                          <td className="px-5 py-3.5 text-right">
                            <button
                              onClick={() => handleApproveUser(itemId)}
                              disabled={actionLoading === `approve-${itemId}`}
                              className="px-3.5 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              {actionLoading === `approve-${itemId}` ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <CheckCircle2 size={13} />
                              )}
                              <span>Approve</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-5 py-16 text-center text-xs text-black/40">
                        No applicants found in queue.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
