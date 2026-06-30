"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CarFront, CheckCircle2, ClipboardCheck, Loader2, MapPin, RefreshCcw, Route } from 'lucide-react';
import { Button } from '@/components/ui/button';

type DispatchTrip = {
  id: number;
  destination: string;
  purpose: string;
  status: 'Approved';
  date: string;
  vehicle: {
    id: number;
    licensePlate: string;
    makeModel: string;
  };
};

type StoredUser = {
  id: number;
  role: string;
};

const dispatchApiUrl = 'http://localhost:5000/api/trip-requests/dispatch';

export default function DriverDispatchPage() {
  const router = useRouter();
  const [trips, setTrips] = useState<DispatchTrip[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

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

  const fetchDispatchTrips = useCallback(async (showRefreshing = false) => {
    const token = getToken();

    if (!token) return;

    if (showRefreshing) {
      setIsRefreshing(true);
    }

    try {
      const response = await fetch(dispatchApiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();

      if (!response.ok) {
        setServerError(result.error || 'Could not load dispatch assignments');
        return;
      }

      setTrips(result.trips || []);
      setServerError(null);
    } catch {
      setServerError('Failed to connect to the server. Please try again later.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [getToken]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      fetchDispatchTrips();
    }, 0);
    const intervalId = window.setInterval(() => {
      fetchDispatchTrips();
    }, 15000);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, [fetchDispatchTrips]);

  const nextTrip = trips[0];
  const uniqueVehicles = useMemo(() => {
    return new Set(trips.map((trip) => trip.vehicle.id)).size;
  }, [trips]);

  return (
    <main className="min-w-0">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900">Dispatch & Coordination</h1>
          <p className="text-sm text-gray-500">Approved trips with assigned vehicle details</p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => fetchDispatchTrips(true)}
          disabled={isRefreshing}
          className="h-10 w-fit gap-2 px-3"
        >
          <RefreshCcw className={isRefreshing ? 'animate-spin' : ''} size={16} />
          <span>Refresh</span>
        </Button>
      </div>

      {serverError && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {serverError}
        </div>
      )}

      <section className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-[#e6f4f1] text-primary">
            <ClipboardCheck size={20} />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Approved Assignments</p>
          <p className="mt-2 text-3xl font-black text-gray-900">{trips.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
            <CarFront size={20} />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Assigned Vehicles</p>
          <p className="mt-2 text-3xl font-black text-gray-900">{uniqueVehicles}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <CheckCircle2 size={20} />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Next Dispatch</p>
          <p className="mt-2 truncate text-lg font-black text-gray-900">{nextTrip ? nextTrip.destination : 'None'}</p>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h2 className="text-base font-bold text-gray-900">Assigned Approved Trips</h2>
            <p className="text-xs font-medium text-gray-500">Only trips assigned to your account are shown</p>
          </div>
          <Route className="text-primary" size={21} />
        </div>

        {isLoading ? (
          <div className="flex min-h-72 items-center justify-center">
            <div className="flex items-center gap-3 text-sm font-semibold text-gray-500">
              <Loader2 className="animate-spin" size={18} />
              <span>Loading dispatch assignments</span>
            </div>
          </div>
        ) : trips.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-[#e6f4f1] text-primary">
              <CarFront size={23} />
            </div>
            <h3 className="font-bold text-gray-900">No approved assigned trips</h3>
            <p className="mt-1 max-w-sm text-sm text-gray-500">
              Approved trips will appear here after an administrator assigns a vehicle.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {trips.map((trip) => (
              <article key={trip.id} className="grid gap-4 p-5 lg:grid-cols-[1fr_280px]">
                <div>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      {trip.status}
                    </span>
                    <span className="text-xs font-semibold text-gray-500">{trip.date}</span>
                  </div>
                  <h3 className="flex items-center gap-2 text-lg font-black text-gray-900">
                    <MapPin size={18} className="text-primary" />
                    <span>{trip.destination}</span>
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-gray-600">{trip.purpose}</p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Assigned Vehicle</p>
                  <p className="mt-2 text-base font-black text-gray-900">{trip.vehicle.makeModel}</p>
                  <p className="mt-1 font-mono text-sm font-bold tracking-wider text-primary">
                    {trip.vehicle.licensePlate}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
