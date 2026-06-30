"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

type TripHistoryRecord = {
  id: number;
  destination: string;
  purpose: string;
  status: string;
  date: string;
};

type StoredUser = {
  id: number;
  role: string;
};

const apiUrl = 'http://localhost:5000/api/trip-requests/history';

export default function DriverHistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState<TripHistoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const getToken = useCallback(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      router.push('/');
      return null;
    }

    const user = JSON.parse(storedUser) as StoredUser;
    if (user.role !== 'DRIVER_REQUESTER') {
      router.push('/admin');
      return null;
    }

    return token;
  }, [router]);

  const fetchHistory = useCallback(async (refresh = false) => {
    const token = getToken();
    if (!token) return;

    if (refresh) setIsRefreshing(true);

    try {
      const response = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (!response.ok) {
        setServerError(result.error || 'Unable to load trip history');
        return;
      }
      setHistory(result.history || []);
      setServerError(null);
    } catch {
      setServerError('Could not connect to the server. Please try again later.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [getToken]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return (
    <main className="min-w-0">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900">Trip History</h1>
          <p className="text-sm text-gray-500">Review your past requests and completion status</p>
        </div>
        <Button
          variant="outline"
          onClick={() => fetchHistory(true)}
          disabled={isRefreshing}
          className="h-10 w-fit gap-2 px-3"
        >
          <RefreshCcw className={isRefreshing ? 'animate-spin' : ''} size={16} />
          Refresh
        </Button>
      </div>

      {serverError && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {serverError}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Trip ID</th>
                <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Date</th>
                <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Destination</th>
                <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Purpose</th>
                <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-500">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="animate-spin" size={16} /> Loading trip history
                    </span>
                  </td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-500">
                    No trip history found. Your completed requests will appear here.
                  </td>
                </tr>
              ) : (
                history.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4 text-sm font-semibold text-gray-900">{record.id}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{new Date(record.date).toLocaleDateString()}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{record.destination}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{record.purpose}</td>
                    <td className="px-4 py-4 text-sm">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        record.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : record.status === 'Approved'
                          ? 'bg-sky-100 text-sky-700'
                          : record.status === 'Pending'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
