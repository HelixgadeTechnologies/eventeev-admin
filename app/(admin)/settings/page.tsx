'use client';

import { useState } from 'react';
import {
  User,
  Lock,
  CheckCircle2,
  Save,
  Server,
  Sliders,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type SettingsTab = 'profile' | 'security' | 'platform' | 'system';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [profile, setProfile] = useState({
    firstName: 'Admin',
    lastName: 'Eventeev',
    email: 'admin@eventeev.com',
    role: 'Super Administrator',
    timeZone: 'Africa/Lagos (GMT+1)',
    language: 'English (US)',
  });

  const [platformConfig, setPlatformConfig] = useState({
    commissionFee: '5.0',
    currency: 'USD ($)',
    requireApproval: true,
    maintenanceMode: false,
    allowRegistration: true,
  });

  const [security, setSecurity] = useState({
    twoFactor: true,
    sessionTimeout: '24 hours',
  });

  const handleSave = (section: string) => {
    setToastMessage(`${section} updated and saved successfully!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const tabs: { id: SettingsTab; label: string; icon: typeof User }[] = [
    { id: 'profile', label: 'Admin Profile', icon: User },
    { id: 'security', label: 'Security & 2FA', icon: Lock },
    { id: 'platform', label: 'Platform Controls', icon: Sliders },
    { id: 'system', label: 'System & API', icon: Server },
  ];

  return (
    <div className="max-w-5xl space-y-6 pb-20 animate-in fade-in duration-200">
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 right-8 z-50 px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2.5 font-semibold text-xs bg-emerald-50 text-emerald-700 border border-emerald-200"
          >
            <CheckCircle2 size={16} />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header */}
      <div>
        <h1 className="text-sm font-semibold text-[#1C1C1C]">Account & Platform Settings</h1>
        <p className="text-xs text-black/40 mt-0.5">
          Configure administrator identity, security controls, and platform governance
        </p>
      </div>

      {/* Tabs Row */}
      <div className="flex items-center gap-1.5 bg-[#F7F9FB] p-1.5 rounded-2xl w-fit flex-wrap">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                isActive
                  ? 'bg-orange-600 text-white font-medium'
                  : 'text-black/60 hover:text-[#1C1C1C] hover:bg-black/[0.04]'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Admin Profile */}
      {activeTab === 'profile' && (
        <div className="bg-[#F7F9FB] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-black/[0.06] pb-4">
            <h3 className="text-sm font-semibold text-[#1C1C1C]">
              Personal & Administrator Details
            </h3>
            <p className="text-xs text-black/40 mt-0.5">
              Update profile credentials associated with administrative audit logs.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF1E6] text-orange-600 font-semibold text-lg flex items-center justify-center">
              AE
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1C1C1C]">
                {profile.firstName} {profile.lastName}
              </p>
              <p className="text-xs text-black/40">{profile.email}</p>
              <span className="inline-flex mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#FFF1E6] text-orange-700">
                {profile.role}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-black/50 block mb-1.5">First Name</label>
              <input
                type="text"
                value={profile.firstName}
                onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none transition-colors"
              />
            </div>

            <div>
              <label className="text-xs text-black/50 block mb-1.5">Last Name</label>
              <input
                type="text"
                value={profile.lastName}
                onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none transition-colors"
              />
            </div>

            <div>
              <label className="text-xs text-black/50 block mb-1.5">Email Address</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none transition-colors"
              />
            </div>

            <div>
              <label className="text-xs text-black/50 block mb-1.5">Timezone</label>
              <input
                type="text"
                value={profile.timeZone}
                onChange={(e) => setProfile({ ...profile, timeZone: e.target.value })}
                className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none transition-colors"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-black/[0.06] flex justify-end">
            <button
              onClick={() => handleSave('Profile')}
              className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Save size={14} />
              <span>Save Profile</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Security & 2FA */}
      {activeTab === 'security' && (
        <div className="bg-[#F7F9FB] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-black/[0.06] pb-4">
            <h3 className="text-sm font-semibold text-[#1C1C1C]">
              Authentication & Cryptography
            </h3>
            <p className="text-xs text-black/40 mt-0.5">
              Protect console access with multi-factor tokens and session policies.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white border border-black/[0.06] flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#1C1C1C]">
                  Two-Factor Authentication (2FA)
                </p>
                <p className="text-[11px] text-black/45 mt-0.5">
                  Require an authenticator code on unrecognized sign-ins.
                </p>
              </div>
              <button
                onClick={() => setSecurity({ ...security, twoFactor: !security.twoFactor })}
                className="text-orange-600 cursor-pointer"
              >
                {security.twoFactor ? (
                  <ToggleRight size={32} />
                ) : (
                  <ToggleLeft size={32} className="text-black/25" />
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-xs text-black/50 block mb-1.5">Current Password</label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-xs text-black/50 block mb-1.5">New Secure Password</label>
                <input
                  type="password"
                  placeholder="Minimum 12 characters"
                  className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-black/[0.06] flex justify-end">
            <button
              onClick={() => handleSave('Security credentials')}
              className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Save size={14} />
              <span>Update Password</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Platform Controls */}
      {activeTab === 'platform' && (
        <div className="bg-[#F7F9FB] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-black/[0.06] pb-4">
            <h3 className="text-sm font-semibold text-[#1C1C1C]">
              Platform Economics & Governance
            </h3>
            <p className="text-xs text-black/40 mt-0.5">
              Configure transaction commissions, currency, and system admission policies.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-black/50 block mb-1.5">Platform Ticket Fee (%)</label>
              <input
                type="text"
                value={platformConfig.commissionFee}
                onChange={(e) =>
                  setPlatformConfig({ ...platformConfig, commissionFee: e.target.value })
                }
                className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none transition-colors"
              />
            </div>

            <div>
              <label className="text-xs text-black/50 block mb-1.5">Settlement Currency</label>
              <select
                value={platformConfig.currency}
                onChange={(e) =>
                  setPlatformConfig({ ...platformConfig, currency: e.target.value })
                }
                className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none cursor-pointer transition-colors"
              >
                <option>USD ($)</option>
                <option>NGN (₦)</option>
                <option>EUR (€)</option>
                <option>GBP (£)</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="p-4 rounded-2xl bg-white border border-black/[0.06] flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#1C1C1C]">Waitlist Gatekeeper</p>
                <p className="text-[11px] text-black/45 mt-0.5">
                  Require administrator approval before new signups can create events.
                </p>
              </div>
              <button
                onClick={() =>
                  setPlatformConfig({
                    ...platformConfig,
                    requireApproval: !platformConfig.requireApproval,
                  })
                }
                className="text-orange-600 cursor-pointer"
              >
                {platformConfig.requireApproval ? (
                  <ToggleRight size={32} />
                ) : (
                  <ToggleLeft size={32} className="text-black/25" />
                )}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-black/[0.06] flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#1C1C1C]">Emergency Maintenance Mode</p>
                <p className="text-[11px] text-black/45 mt-0.5">
                  Temporarily suspend ticket checkout for scheduled database migrations.
                </p>
              </div>
              <button
                onClick={() =>
                  setPlatformConfig({
                    ...platformConfig,
                    maintenanceMode: !platformConfig.maintenanceMode,
                  })
                }
                className="text-orange-600 cursor-pointer"
              >
                {platformConfig.maintenanceMode ? (
                  <ToggleRight size={32} />
                ) : (
                  <ToggleLeft size={32} className="text-black/25" />
                )}
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-black/[0.06] flex justify-end">
            <button
              onClick={() => handleSave('Platform governance settings')}
              className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Save size={14} />
              <span>Save Configurations</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 4: System & API */}
      {activeTab === 'system' && (
        <div className="bg-[#F7F9FB] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-black/[0.06] pb-4">
            <h3 className="text-sm font-semibold text-[#1C1C1C]">
              System Infrastructure & Microservices
            </h3>
            <p className="text-xs text-black/40 mt-0.5">
              Live environment parameters, API gateway endpoints, and uptime telemetry.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white border border-black/[0.06]">
              <span className="text-[11px] text-black/40">Gateway API Endpoint</span>
              <p className="text-xs font-mono font-medium text-[#1C1C1C] mt-1 break-all">
                https://eventeevapi.onrender.com/api
              </p>
              <span className="inline-flex mt-2.5 items-center gap-1 text-[10px] font-semibold text-emerald-800 bg-[#E2F5EA] px-2.5 py-0.5 rounded-full">
                <CheckCircle2 size={11} /> Connected (HTTP 200)
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-black/[0.06]">
              <span className="text-[11px] text-black/40">Build Engine</span>
              <p className="text-xs font-mono font-medium text-[#1C1C1C] mt-1">
                Next.js 16.2.4 (Turbopack + React 19)
              </p>
              <span className="inline-flex mt-2.5 items-center gap-1 text-[10px] font-semibold text-orange-700 bg-[#FFF1E6] px-2.5 py-0.5 rounded-full">
                Production Optimized
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
