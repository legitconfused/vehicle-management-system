import React from 'react';
import { CarFront } from 'lucide-react';
import { DriverNav } from '@/components/driver-nav';
import { UserNav } from '@/components/user-nav';

export default function DriverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f4f7f6] font-poppins text-gray-900">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-white">
              <CarFront size={19} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-sm font-black leading-tight text-gray-900">LASU VMS</p>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-500">Driver / Requester</p>
            </div>
          </div>
          <UserNav />
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-[220px_1fr] md:px-6">
        <aside className="h-fit rounded-xl border border-gray-200 bg-white p-2 shadow-sm">
          <DriverNav />
        </aside>
        {children}
      </div>
    </div>
  );
}
