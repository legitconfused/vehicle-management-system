"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type ReportDetails = {
  id: number;
  title: string;
  description: string;
  conclusion?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  reporterId: number;
  reporterName: string;
};

type MessageRecord = {
  id: number;
  senderId: number;
  message: string;
  createdAt: string;
};

type StoredUser = {
  id: number;
  role: string;
};

export default function DriverReportDetailPage() {
  const router = useRouter();
  const params = useParams();
  const reportId = Number(params?.id);
  const [report, setReport] = useState<ReportDetails | null>(null);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [messageText, setMessageText] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const fetchReport = useCallback(async () => {
    if (!reportId) return;
    const token = getToken();
    if (!token) return;

    setIsLoading(true);
    setServerError(null);

    try {
      const response = await fetch(`http://localhost:5000/api/reports/${reportId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (!response.ok) {
        setServerError(result.error || 'Unable to load report details');
        return;
      }
      setReport(result.report);
      setMessages(result.messages || []);
    } catch {
      setServerError('Could not connect to the server. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }, [reportId, getToken]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const sendMessage = async () => {
    if (!messageText.trim() || !reportId) return;
    const token = getToken();
    if (!token) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`http://localhost:5000/api/reports/${reportId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: messageText.trim() }),
      });
      const result = await response.json();
      if (!response.ok) {
        setServerError(result.error || 'Unable to send message');
        return;
      }
      setMessages((current) => [...current, result.message]);
      setMessageText('');
    } catch {
      setServerError('Could not connect to the server. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="min-w-0 flex items-center justify-center py-20 text-gray-500">
        <Loader2 className="animate-spin mr-2" size={16} /> Loading report details
      </main>
    );
  }

  return (
    <main className="min-w-0">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900">Incident Report</h1>
          <p className="text-sm text-gray-500">Review the report details and continue the conversation.</p>
        </div>
      </div>

      {serverError && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {serverError}
        </div>
      )}

      {report ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{report.title}</h2>
                <p className="mt-1 text-sm text-gray-500">Reported by {report.reporterName}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
                {report.status}
              </span>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-gray-700 mb-2">Description</h3>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{report.description}</p>
              </div>
              {report.conclusion && (
                <div>
                  <h3 className="text-sm font-bold text-gray-700 mb-2">Conclusion</h3>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{report.conclusion}</p>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4">
              <h3 className="text-base font-bold text-gray-900">Conversation</h3>
              <p className="text-sm text-gray-500">Message back and forth with the admin team.</p>
            </div>

            <div className="mb-5 max-h-[420px] space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-4">
              {messages.length === 0 ? (
                <p className="text-sm text-gray-500">No messages yet. Start the conversation below.</p>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="rounded-2xl bg-white p-4 shadow-sm">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{msg.message}</p>
                    <p className="mt-2 text-xs text-gray-400">{new Date(msg.createdAt).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-3">
              <textarea
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                className="h-28 w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="Type your message here..."
              />
              <Button onClick={sendMessage} disabled={isSubmitting || !messageText.trim()} className="h-11 w-full justify-center gap-2">
                <Send size={16} />
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-500">Report details could not be loaded.</p>
      )}
    </main>
  );
}
