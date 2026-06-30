"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, RefreshCcw, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

type AdminTripRequest = {
  id: number;
  requesterName: string;
  destination: string;
  purpose: string;
  status: 'Pending' | 'Approved' | 'Completed' | 'Rejected';
  date: string;
};

type StoredUser = {
  id: number;
  role: string;
};

const apiUrl = 'http://localhost:5000/api/admin/trip-requests';

export default function AdminTripRequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<AdminTripRequest[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [actionPending, setActionPending] = useState<number | null>(null);

  const getToken = useCallback(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      router.push('/');
      return null;
    }

    const user = JSON.parse(storedUser) as StoredUser;
    if (user.role !== 'FLEET_ADMIN') {
      router.push('/driver/requests');
      return null;
    }

    return token;
  }, [router]);

  const fetchPendingRequests = useCallback(async (refresh = false) => {
    const token = getToken();
    if (!token) return;

    if (refresh) setIsRefreshing(true);
    setServerError(null);

    try {
      const response = await fetch(`${apiUrl}?status=Pending`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (!response.ok) {
        setServerError(result.error || 'Unable to load pending requests');
        return;
      }
      setRequests(result.requests || []);
    } catch {
      setServerError('Could not connect to the server. Please try again later.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [getToken]);

  useEffect(() => {
    fetchPendingRequests();
  }, [fetchPendingRequests]);

  const updateRequest = async (id: number, status: 'Approved' | 'Rejected') => {
    const token = getToken();
    if (!token) return;

    setActionPending(id);
    setServerError(null);

    try {
      const response = await fetch(`${apiUrl}/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok) {
        setServerError(result.error || `Unable to ${status.toLowerCase()} request`);
        return;
      }

      setRequests((current) => current.filter((request) => request.id !== id));
    } catch {
      setServerError('Could not connect to the server. Please try again later.');
    } finally {
      setActionPending(null);
    }
  };

  const statusCounts = useMemo(() => {
    return requests.reduce((counts, request) => {
      counts[request.status] = (counts[request.status] || 0) + 1;
      return counts;
    }, { Pending: 0, Approved: 0, Completed: 0, Rejected: 0 } as Record<string, number>);
  }, [requests]);

  return (
    <main className="min-w-0">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900">Trip Approval Dashboard</h1>
          <p className="text-sm text-gray-500">Review pending trip requests and approve or reject them.</p>
        </div>
        <Button
          variant="outline"
          onClick={() => fetchPendingRequests(true)}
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

      <section className="grid gap-4 md:grid-cols-4 mb-6">
        {['Pending', 'Approved', 'Rejected', 'Completed'].map((status) => (
          <div key={status} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">{status}</p>
            <p className="mt-2 text-3xl font-black text-gray-900">{statusCounts[status] || 0}</p>
          </div>
        ))}
      </section>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Pending Requests</h2>
            <p className="text-sm text-gray-500">Only pending requests can be approved or rejected.</p>
          </div>
          {isLoading && (
            <div className="inline-flex items-center gap-2 text-sm text-gray-500">
              <Loader2 className="animate-spin" size={16} /> Loading
            </div>
          )}
        </div>

        {requests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 p-10 text-center text-sm text-gray-500">
            No pending trip requests currently.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead>
                <tr className="text-xs uppercase tracking-[0.18em] text-gray-500">
                  <th className="px-4 py-3">Requester</th>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Purpose</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-600">
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td className="px-4 py-4 font-semibold text-gray-900">{request.requesterName}</td>
                    <td className="px-4 py-4">{request.destination}</td>
                    <td className="px-4 py-4">{request.date}</td>
                    <td className="px-4 py-4 max-w-[320px] truncate">{request.purpose}</td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700">
                        {request.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => updateRequest(request.id, 'Approved')}
                          disabled={actionPending === request.id}
                        >
                          <CheckCircle2 size={14} />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => updateRequest(request.id, 'Rejected')}
                          disabled={actionPending === request.id}
                        >
                          <XCircle size={14} />
                          Reject
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
