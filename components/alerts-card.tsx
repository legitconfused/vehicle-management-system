"use client";

import React, { useEffect, useState } from 'react';
import { TriangleAlert } from 'lucide-react';

export function AlertsCard() {
  const [expiringDrivers, setExpiringDrivers] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem('vms_drivers');
      if (stored) {
        const drivers = JSON.parse(stored);
        const today = new Date();
        const twelveMonthsFromNow = new Date();
        twelveMonthsFromNow.setMonth(today.getMonth() + 12);

        const expiring = drivers.filter((driver: any) => {
          if (!driver.dateOfExpiry) return false;
          const expiryDate = new Date(driver.dateOfExpiry);
          return expiryDate <= twelveMonthsFromNow;
        });

        // Sort so that the soonest to expire (or most expired) comes first
        expiring.sort((a: any, b: any) => new Date(a.dateOfExpiry).getTime() - new Date(b.dateOfExpiry).getTime());

        setExpiringDrivers(expiring);
      }
    } catch (e) {
      console.error('Error parsing drivers:', e);
    }
  }, []);

  if (!mounted) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center space-x-2 mb-3">
          <TriangleAlert size={20} className="text-gray-800" strokeWidth={2.5} />
          <h2 className="text-base font-bold text-gray-900">Licence Expiry Alerts</h2>
        </div>
        <p className="text-gray-500 text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-center space-x-2 mb-3">
        <TriangleAlert size={20} className={expiringDrivers.length > 0 ? "text-orange-500" : "text-gray-800"} strokeWidth={2.5} />
        <h2 className="text-base font-bold text-gray-900">Licence Expiry Alerts</h2>
      </div>
      {expiringDrivers.length > 0 ? (
        <ul className="space-y-2 mt-2">
          {expiringDrivers.map((driver, index) => {
            const isExpired = new Date(driver.dateOfExpiry) < new Date();
            return (
              <li key={index} className="flex justify-between items-center text-sm border-b border-gray-50 pb-2 last:border-0 last:pb-0">
                <span className="font-medium text-gray-800">{driver.fullName}</span>
                <span className={`text-xs font-bold px-2 py-1 rounded ${isExpired ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
                  {isExpired ? 'Expired' : new Date(driver.dateOfExpiry).toLocaleDateString()}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-gray-500 text-sm">No licences expiring within 12 months.</p>
      )}
    </div>
  );
}
