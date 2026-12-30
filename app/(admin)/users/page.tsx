'use client';

import { useState, useEffect } from 'react';
import {
  Search,
  UserPlus,
  ShieldCheck,
  Ban,
  Loader2,
  X,
  CheckCircle2,
  AlertCircle,
  Globe,
  Eye,
  Users,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

interface User {
  _id?: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email: string;
  role: string;
  country?: string;
  avatar?: string;
  isVerified?: boolean;
  isWaitlisted?: boolean;
  status?: string;
  isBlocked?: boolean;
  createdAt?: string;
}

export default function UserManagementPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('All Roles');

  const [isAddAdminOpen, setIsAddAdminOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });

  const fetchUsers = async (showLoading = false) => {
    try {
      if (showLoading) setIsLoading(true);
      const data = await api.get<{ users: User[] }>('/admin/users');
      setUsers(data.users || []);
    } catch (err: unknown) {
      console.error('Fetch Users Error:', err);
      const message = err instanceof Error ? err.message : 'Failed to load user directory.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    const loadUsers = async () => {
      try {
        const data = await api.get<{ users: User[] }>('/admin/users');
        if (!ignore) {
          setUsers(data.users || []);
        }
      } catch (err: unknown) {
        console.error('Fetch Users Error:', err);
        if (!ignore) {
          const message = err instanceof Error ? err.message : 'Failed to load user directory.';
          setError(message);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    loadUsers();
    return () => {
      ignore = true;
    };
  }, []);

  const handleStatusUpdate = async (id: string, currentStatus?: string, isBlocked?: boolean) => {
    const isCurrentlyActive = currentStatus?.toLowerCase() === 'active' || isBlocked === false;
    const newStatus = isCurrentlyActive ? 'blocked' : 'active';

    try {
      setActionLoading(`status-${id}`);
      await api.request(`/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setSuccess(`User marked as ${newStatus}.`);
      setUsers((prev) =>
        prev.map((u) =>
          (u._id || u.id) === id
            ? { ...u, status: newStatus, isBlocked: newStatus === 'blocked' }
            : u
        )
      );
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update status.';
      setError(message);
      setTimeout(() => setError(null), 3000);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRoleUpdate = async (id: string, currentRole: string) => {
    const newRole = currentRole.toLowerCase() === 'admin' ? 'user' : 'admin';
    try {
      setActionLoading(`role-${id}`);
      await api.request(`/admin/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      });
      setSuccess(`User role transitioned to ${newRole.toUpperCase()}.`);
      setUsers((prev) => prev.map((u) => ((u._id || u.id) === id ? { ...u, role: newRole } : u)));
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update role.';
      setError(message);
      setTimeout(() => setError(null), 3000);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      await api.post('/admin/create', newAdmin);
      setSuccess('New administrator account provisioned successfully!');
      setIsAddAdminOpen(false);
      setNewAdmin({ firstName: '', lastName: '', email: '', password: '' });
      fetchUsers(true);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to provision administrator.';
      setError(message);
      setTimeout(() => setError(null), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || '';
    const matchesSearch =
      fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.country || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole =
      selectedRole === 'All Roles' || user.role.toLowerCase() === selectedRole.toLowerCase();
    return matchesSearch && matchesRole;
  });

  const adminsCount = users.filter((u) => u.role?.toLowerCase() === 'admin').length;
  const standardUsersCount = users.filter((u) => u.role?.toLowerCase() !== 'admin').length;
  const activeUsersCount = users.filter(
    (u) => !(u.status?.toLowerCase() === 'blocked' || u.isBlocked === true)
  ).length;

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-sm font-semibold text-[#1C1C1C]">User Directory</h1>
          <p className="text-xs text-black/40 mt-0.5">
            Manage platform accounts, roles, and access permissions
          </p>
        </div>

        <button
          onClick={() => setIsAddAdminOpen(true)}
          className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer w-fit"
        >
          <UserPlus size={14} />
          <span>Add Admin</span>
        </button>
      </div>

      {/* Pastel KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div
          onClick={() => setSelectedRole('All Roles')}
          className="bg-[#EDEEFC] rounded-2xl p-5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <p className="text-xs text-[#1C1C1C] mb-2">Total Directory</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
              {users.length}
            </span>
            <Users size={15} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>

        <div
          onClick={() => setSelectedRole('Admin')}
          className="bg-[#FFF1E6] rounded-2xl p-5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <p className="text-xs text-[#1C1C1C] mb-2">Super Admins</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-orange-600 tabular-nums">
              {adminsCount}
            </span>
            <ShieldCheck size={15} strokeWidth={1.6} className="text-orange-500" />
          </div>
        </div>

        <div
          onClick={() => setSelectedRole('User')}
          className="bg-[#E6F1FD] rounded-2xl p-5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <p className="text-xs text-[#1C1C1C] mb-2">Standard Users</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
              {standardUsersCount}
            </span>
            <span className="text-xs text-black/40">Organizers</span>
          </div>
        </div>

        <div className="bg-[#EDEEFC] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Active Accounts</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
              {activeUsersCount}
            </span>
            <CheckCircle2 size={15} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>
      </div>

      {/* Search & Role Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#F7F9FB] p-4 rounded-2xl">
        <div className="relative w-full sm:max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35"
            size={14}
          />
          <input
            type="text"
            placeholder="Search by name, email, country…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl py-2 pl-8 pr-4 outline-none text-xs text-[#1C1C1C] placeholder:text-black/30 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {['All Roles', 'Admin', 'User'].map((roleOpt) => (
            <button
              key={roleOpt}
              type="button"
              onClick={() => setSelectedRole(roleOpt)}
              className={`px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                selectedRole === roleOpt
                  ? 'bg-orange-600 text-white font-medium'
                  : 'text-black/60 hover:text-[#1C1C1C] hover:bg-black/[0.04]'
              }`}
            >
              {roleOpt}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-[#F7F9FB] rounded-2xl p-4 sm:p-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="animate-spin text-orange-500" size={28} strokeWidth={1.75} />
            <p className="text-xs text-black/40">Loading user directory…</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-black/[0.05] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-black/[0.06]">
                    <th className="px-5 py-3.5 text-xs font-medium text-black/40">User Profile</th>
                    <th className="px-5 py-3.5 text-xs font-medium text-black/40">Role</th>
                    <th className="px-5 py-3.5 text-xs font-medium text-black/40">Origin</th>
                    <th className="px-5 py-3.5 text-xs font-medium text-black/40 text-center">
                      Status
                    </th>
                    <th className="px-5 py-3.5 text-xs font-medium text-black/40 text-right">
                      Access Controls
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05]">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => {
                      const userId = user._id || user.id || '';
                      const fullName = user.firstName
                        ? `${user.firstName} ${user.lastName || ''}`.trim()
                        : user.name || 'User';
                      const isAdmin = user.role?.toLowerCase() === 'admin';
                      const isBlocked =
                        user.status?.toLowerCase() === 'blocked' || user.isBlocked === true;

                      return (
                        <tr
                          key={userId}
                          onClick={() => userId && router.push(`/users/${userId}`)}
                          className="hover:bg-[#F7F9FB] transition-colors group cursor-pointer"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              {user.avatar ? (
                                <img
                                  src={user.avatar}
                                  alt={fullName}
                                  className="w-9 h-9 rounded-full object-cover ring-1 ring-black/[0.06]"
                                />
                              ) : (
                                <div
                                  className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-xs ${
                                    isAdmin
                                      ? 'bg-[#FFF1E6] text-orange-600'
                                      : 'bg-[#EDEEFC] text-[#1C1C1C]'
                                  }`}
                                >
                                  {fullName.charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <Link
                                  href={userId ? `/users/${userId}` : '/users'}
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-xs font-semibold text-[#1C1C1C] group-hover:text-orange-600 hover:underline transition-colors flex items-center gap-1.5"
                                >
                                  <span>{fullName}</span>
                                  {user.isVerified && (
                                    <span title="Verified Account" className="text-orange-500">
                                      <CheckCircle2 size={12} />
                                    </span>
                                  )}
                                </Link>
                                <p className="text-[11px] text-black/40">{user.email}</p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-3.5">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold capitalize ${
                                isAdmin
                                  ? 'bg-[#FFF1E6] text-orange-700'
                                  : 'bg-[#F7F9FB] text-black/65'
                              }`}
                            >
                              {user.role}
                            </span>
                          </td>

                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-1.5 text-xs text-[#1C1C1C]">
                              <Globe size={13} className="text-black/35" />
                              <span>{user.country || 'Global'}</span>
                            </div>
                          </td>

                          <td className="px-5 py-3.5 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 ${
                                isBlocked
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-[#E2F5EA] text-emerald-800'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isBlocked ? 'bg-rose-500' : 'bg-emerald-600'
                                }`}
                              />
                              {isBlocked ? 'Blocked' : 'Active'}
                            </span>
                          </td>

                          <td
                            className="px-5 py-3.5 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center justify-end gap-2">
                              {userId && (
                                <Link
                                  href={`/users/${userId}`}
                                  title="View user details"
                                  className="px-2.5 py-1.5 rounded-xl bg-[#F7F9FB] hover:bg-orange-50 text-[#1C1C1C] hover:text-orange-600 text-xs font-medium transition-colors flex items-center gap-1"
                                >
                                  <Eye size={13} />
                                  <span>Details</span>
                                </Link>
                              )}

                              <button
                                disabled={actionLoading === `role-${userId}`}
                                onClick={() => handleRoleUpdate(userId, user.role)}
                                title={isAdmin ? 'Demote to User' : 'Promote to Admin'}
                                className="px-2.5 py-1.5 rounded-xl bg-[#F7F9FB] hover:bg-orange-50 text-[#1C1C1C] hover:text-orange-600 text-xs font-medium transition-colors cursor-pointer flex items-center gap-1"
                              >
                                {actionLoading === `role-${userId}` ? (
                                  <Loader2 size={13} className="animate-spin text-orange-500" />
                                ) : (
                                  <ShieldCheck size={13} />
                                )}
                                <span>{isAdmin ? 'Demote' : 'Make Admin'}</span>
                              </button>

                              <button
                                disabled={actionLoading === `status-${userId}`}
                                onClick={() =>
                                  handleStatusUpdate(userId, user.status, user.isBlocked)
                                }
                                title={isBlocked ? 'Unblock user' : 'Block user'}
                                className={`p-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                                  isBlocked
                                    ? 'bg-[#E2F5EA] text-emerald-700 hover:bg-emerald-100'
                                    : 'bg-[#F7F9FB] text-black/45 hover:bg-rose-50 hover:text-rose-600'
                                }`}
                              >
                                {actionLoading === `status-${userId}` ? (
                                  <Loader2 size={13} className="animate-spin text-rose-500" />
                                ) : (
                                  <Ban size={13} />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-5 py-16 text-center text-xs text-black/40">
                        No users found matching your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add Admin Modal */}
      <AnimatePresence>
        {isAddAdminOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/25 backdrop-blur-[2px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white w-full max-w-md rounded-2xl p-6 sm:p-7 shadow-xl border border-black/[0.08] relative"
            >
              <div className="flex items-center justify-between pb-4 border-b border-black/[0.06]">
                <div>
                  <h3 className="text-base font-semibold text-[#1C1C1C]">
                    Provision Administrator
                  </h3>
                  <p className="text-xs text-black/40 mt-0.5">Grant elevated console privileges</p>
                </div>
                <button
                  onClick={() => setIsAddAdminOpen(false)}
                  className="p-1.5 rounded-lg text-black/40 hover:text-[#1C1C1C] hover:bg-black/[0.04] cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCreateAdmin} className="mt-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-black/50 block mb-1">First Name</label>
                    <input
                      required
                      type="text"
                      value={newAdmin.firstName}
                      onChange={(e) => setNewAdmin({ ...newAdmin, firstName: e.target.value })}
                      placeholder="Jane"
                      className="w-full bg-[#F7F9FB] border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-black/50 block mb-1">Last Name</label>
                    <input
                      required
                      type="text"
                      value={newAdmin.lastName}
                      onChange={(e) => setNewAdmin({ ...newAdmin, lastName: e.target.value })}
                      placeholder="Doe"
                      className="w-full bg-[#F7F9FB] border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-black/50 block mb-1">Email Address</label>
                  <input
                    required
                    type="email"
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                    placeholder="admin@eventeev.com"
                    className="w-full bg-[#F7F9FB] border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs text-black/50 block mb-1">Security Password</label>
                  <input
                    required
                    type="password"
                    value={newAdmin.password}
                    onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                    placeholder="••••••••••••"
                    className="w-full bg-[#F7F9FB] border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none transition-colors"
                  />
                </div>

                <div className="pt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddAdminOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-black/60 hover:bg-black/[0.04] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                  >
                    {isLoading ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <ShieldCheck size={13} />
                    )}
                    <span>Create Admin</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
