"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ClipboardList, Route, UserRound } from 'lucide-react';

const navItems = [
  {
    href: '/driver/profile',
    label: 'Profile',
    icon: UserRound,
  },
  {
    href: '/driver/requests',
    label: 'Trip Requests',
    icon: ClipboardList,
  },
  {
    href: '/driver/reports',
    label: 'Incidents',
    icon: ClipboardList,
  },
  {
    href: '/driver/history',
    label: 'Trip History',
    icon: ClipboardList,
  },
  {
    href: '/driver/dispatch',
    label: 'Dispatch',
    icon: Route,
  },
  {
    href: '/driver/inspection',
    label: 'Inspection',
    icon: ClipboardList,
  },
];

export function DriverNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
              isActive
                ? 'bg-[#e6f4f1] font-bold text-primary'
                : 'font-semibold text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Icon size={17} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
