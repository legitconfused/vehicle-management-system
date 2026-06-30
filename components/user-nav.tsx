"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export function UserNav() {
  const [userName, setUserName] = useState<string>('');
  const [userRole, setUserRole] = useState<string>('');

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        setUserName(user.name || 'Unknown User');
        setUserRole(user.role ? user.role.replace('_', ' ') : '');
      } else {
        setUserName('Guest User');
      }
    } catch (e) {
      setUserName('Guest User');
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // Avoid hydration mismatch by not rendering until mounted if needed, but since it's just text, it's fine.
  // Actually to be safe from hydration errors with localStorage, we can render a skeleton or wait till mounted.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center space-x-6">
        <span className="font-bold text-sm text-gray-900">...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-6">
      {userRole && (
        <span className="bg-[#e6f4f1] text-[#00705a] text-[11px] font-bold px-3 py-1.5 rounded-md tracking-wider hidden sm:block">
          {userRole.toUpperCase()}
        </span>
      )}
      <span className="font-bold text-sm text-gray-900">
        {userName}
      </span>
      <Link 
        href="/" 
        onClick={handleLogout}
        className="border border-gray-300 text-gray-700 text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
      >
        Logout
      </Link>
    </div>
  );
}
