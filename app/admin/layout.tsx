import React from 'react';
import Link from 'next/link';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { UserNav } from '@/components/user-nav';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-[#f4f7f6] font-poppins text-gray-900 w-full">
        {/* Sidebar */}
        <AppSidebar />

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-h-screen overflow-hidden w-full">
          {/* Top Navbar */}
          <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 md:px-8 flex-shrink-0 sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="-ml-2 text-gray-500" />
              <div className="text-gray-500 text-sm font-medium hidden md:block">
                LASU — Vehicle Management System
              </div>
            </div>
            <UserNav />
          </header>

          {/* Page Content */}
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
