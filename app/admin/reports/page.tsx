"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type AdminReport = {
  id: number;
  title: string;
  description: string;
  conclusion?: string;
  status: string;
  reporterId: number;
  reporterName: string;
  createdAt: string;
  updatedAt: string;
};

type StoredUser = {
  id: number;
  role: string;
};

const apiUrl = 'http://localhost:5000/api/reports';

export default function AdminReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<AdminReport | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionPending, setIsActionPending] = useState(false);

  const getToken = useCallback(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      router.push('/');
      return null;
    }

    const user = JSON.parse(storedUser) as StoredUser;
    if (user.role !== 'FLEET_ADMIN') {
      router.push('/driver/profile');
      return null;
    }

    return token;
  }, [router]);

  const fetchReports = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setIsLoading(true);
    setServerError(null);

    try {
      const response = await fetch(`${apiUrl}/admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (!response.ok) {
        setServerError(result.error || 'Unable to load reports');
        return;
      }
      setReports(result.reports || []);
    } catch {
      setServerError('Could not connect to the server. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleStatusChange = async (reportId: number, status: string) => {
    const token = getToken();
    if (!token) return;

    setIsActionPending(true);
    try {
      const response = await fetch(`${apiUrl}/${reportId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok) {
        setServerError(result.error || 'Unable to update report status');
        return;
      }
      setReports((current) => current.map((report) => report.id === reportId ? { ...report, status } : report));
      if (selectedReport?.id === reportId) {
        setSelectedReport({ ...selectedReport, status });
      }
    } catch {
      setServerError('Could not connect to the server. Please try again later.');
    } finally {
      setIsActionPending(false);
    }
  };

  const statusClass = (status: string) => {
    switch (status) {
      case 'Suspended': return 'bg-red-100 text-red-700';
      case 'Meeting Requested': return 'bg-amber-100 text-amber-700';
      case 'Under Review': return 'bg-sky-100 text-sky-700';
      case 'Closed': return 'bg-emerald-100 text-emerald-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const summaryCounts = useMemo(() => {
    return reports.reduce((counts, report) => {
      counts[report.status] = (counts[report.status] || 0) + 1;
      return counts;
    }, {} as Record<string, number>);
  }, [reports]);

  return (
    <main className="min-w-0">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900">Incident Review</h1>
          <p className="text-sm text-gray-500">Review incoming reports and take action with the admin team</p>
        </div>
      </div>

      {serverError && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {serverError}
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-4 mb-6">
        {['Open', 'Under Review', 'Meeting Requested', 'Suspended', 'Closed'].map((status) => (
          <div key={status} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">{status}</p>
            <p className="mt-2 text-3xl font-black text-gray-900">{summaryCounts[status] || 0}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <div className="space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Reports Queue</h2>
            <div className="space-y-3">
              {isLoading ? (
                <div className="flex min-h-[180px] items-center justify-center text-sm text-gray-500">
                  <Loader2 className="animate-spin mr-2" size={16} /> Loading reports
                </div>
              ) : reports.length === 0 ? (
                <p className="text-sm text-gray-500">No incident reports available.</p>
              ) : (
                reports.map((report) => (
                  <button
                    key={report.id}
                    type="button"
                    onClick={() => setSelectedReport(report)}
                    className="w-full rounded-2xl border border-gray-100 bg-slate-50 p-4 text-left hover:border-primary hover:bg-white transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-gray-900">{report.title}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusClass(report.status)}`}>
                        {report.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600 line-clamp-2">{report.description}</p>
                    <p className="mt-3 text-xs uppercase tracking-[0.25em] text-gray-400">{report.reporterName}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          {selectedReport ? (
            <>
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedReport.title}</h2>
                  <p className="mt-1 text-sm text-gray-500">Reported by {selectedReport.reporterName}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusClass(selectedReport.status)}`}>
                  {selectedReport.status}
                </span>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-gray-700 mb-2">Description</h3>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{selectedReport.description}</p>
                </div>

                {selectedReport.conclusion && (
                  <div>
                    <h3 className="text-sm font-bold text-gray-700 mb-2">Conclusion</h3>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap">{selectedReport.conclusion}</p>
                  </div>
                )}

                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-gray-700">Actions</h3>
                  <div className="flex flex-wrap gap-3">
                    <Button onClick={() => handleStatusChange(selectedReport.id, 'Suspended')} disabled={isActionPending} variant="destructive">
                      Suspend
                    </Button>
                    <Button onClick={() => handleStatusChange(selectedReport.id, 'Meeting Requested')} disabled={isActionPending} variant="outline">
                      Invite for Meeting
                    </Button>
                    <Button onClick={() => handleStatusChange(selectedReport.id, 'Under Review')} disabled={isActionPending} variant="secondary">
                      Mark Under Review
                    </Button>
                    <Button onClick={() => handleStatusChange(selectedReport.id, 'Closed')} disabled={isActionPending} variant="ghost">
                      Close Report
                    </Button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex min-h-[320px] flex-col items-center justify-center text-center text-gray-500">
              <p className="text-sm font-semibold">Select a report to review its details</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
