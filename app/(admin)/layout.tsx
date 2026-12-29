'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import RightPanel from '@/components/RightPanel';
import { AdminDataProvider } from '@/components/AdminDataContext';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);
  const [desktopRightPanelOpen, setDesktopRightPanelOpen] = useState(true);
  const [mobileRightPanelOpen, setMobileRightPanelOpen] = useState(false);

  const handleToggleLeft = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSidebarOpen((prev) => !prev);
    } else {
      setDesktopSidebarCollapsed((prev) => !prev);
    }
  };

  const handleToggleRight = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1280) {
      setMobileRightPanelOpen((prev) => !prev);
    } else {
      setDesktopRightPanelOpen((prev) => !prev);
    }
  };

  return (
    <AdminDataProvider>
      <div className="min-h-screen bg-white text-[#1C1C1C] font-sans antialiased">
        {/* Left Navigation Sidebar */}
        <Sidebar
          isOpen={mobileSidebarOpen}
          collapsed={desktopSidebarCollapsed}
          onClose={() => setMobileSidebarOpen(false)}
        />

        {/* Center Main Column */}
        <div
          className={`min-h-screen flex flex-col transition-all duration-200 ease-out ${
            desktopSidebarCollapsed ? 'lg:pl-0' : 'lg:pl-[212px]'
          } ${desktopRightPanelOpen ? 'xl:pr-[280px]' : 'xl:pr-0'}`}
        >
          <TopBar
            onToggleLeftSidebar={handleToggleLeft}
            onToggleRightPanel={handleToggleRight}
          />

          <main className="flex-1 px-5 sm:px-7 py-6 min-w-0">
            {children}
          </main>
        </div>

        {/* Right Notifications / Activities / Contacts Sidebar */}
        <RightPanel
          desktopOpen={desktopRightPanelOpen}
          mobileOpen={mobileRightPanelOpen}
          onCloseMobile={() => setMobileRightPanelOpen(false)}
        />
      </div>
    </AdminDataProvider>
  );
}
