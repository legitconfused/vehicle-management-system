"use client";

import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { Input } from "@/components/ui/input";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

const editDriverSchema = z.object({
  fullName: z.string().min(1, 'Required'),
  licenceNumber: z.string().min(1, 'Required'),
  dateOfExpiry: z.string().min(1, 'Required'),
  driverClass: z.string().min(1, 'Required'),
  assignedVehicle: z.string().optional(),
  status: z.string().min(1, 'Required'),
});

type EditFormValues = z.infer<typeof editDriverSchema>;

const initialDrivers = [
  {
    id: 'D1',
    initials: 'AT',
    initialsBg: 'bg-[#e6f4f1]',
    initialsColor: 'text-[#006650]',
    fullName: 'Adeyemi Taiwo',
    employeeId: 'LASU/STF/2341',
    phone: '08012345678',
    status: 'ACTIVE',
    statusBadgeBg: 'bg-[#e6f4f1]',
    statusBadgeText: 'text-[#006650]',
    licenceExpired: true,
    licenceNumber: 'LAG-2019-00123',
    dateOfExpiry: '2026-04-15',
    driverClass: 'Commercial',
    assignedVehicle: 'KJA-204-AA',
    trips: '142'
  },
  {
    id: 'D2',
    initials: 'CO',
    initialsBg: 'bg-[#e6f4f1]',
    initialsColor: 'text-[#006650]',
    fullName: 'Chukwuemeka Obi',
    employeeId: 'LASU/STF/1892',
    phone: '08098765432',
    status: 'ACTIVE',
    statusBadgeBg: 'bg-[#e6f4f1]',
    statusBadgeText: 'text-[#006650]',
    licenceExpired: true,
    licenceNumber: 'LAG-2020-00456',
    dateOfExpiry: '2025-06-01',
    driverClass: 'Commercial',
    assignedVehicle: 'KJA-881-BB',
    trips: '98'
  },
  {
    id: 'D3',
    initials: 'FB',
    initialsBg: 'bg-gray-100',
    initialsColor: 'text-[#006650]/60',
    fullName: 'Fatima Bello',
    employeeId: 'LASU/STF/2109',
    phone: '08055544433',
    status: 'INACTIVE',
    statusBadgeBg: 'bg-gray-100',
    statusBadgeText: 'text-gray-500',
    licenceExpired: true,
    licenceNumber: 'LAG-2018-00789',
    dateOfExpiry: '2025-02-28',
    driverClass: 'Private',
    assignedVehicle: 'None',
    trips: '57'
  }
];

export default function DriverRegistry() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<any>(null);

  // Initialize from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('vms_drivers');
    if (stored) {
      setDrivers(JSON.parse(stored));
    } else {
      setDrivers(initialDrivers);
      localStorage.setItem('vms_drivers', JSON.stringify(initialDrivers));
    }
  }, []);

  const saveDrivers = (newDrivers: any[]) => {
    setDrivers(newDrivers);
    localStorage.setItem('vms_drivers', JSON.stringify(newDrivers));
  };

  const form = useForm<EditFormValues>({
    resolver: zodResolver(editDriverSchema),
    mode: 'onChange',
  });

  const filteredDrivers = drivers.filter(d => {
    const term = searchQuery.toLowerCase();
    return d.fullName?.toLowerCase().includes(term) || 
           d.employeeId?.toLowerCase().includes(term) || 
           d.licenceNumber?.toLowerCase().includes(term);
  });

  const handleRemove = (id: string) => {
    if (confirm("Are you sure you want to completely remove this driver's record?")) {
      saveDrivers(drivers.filter(d => d.id !== id));
    }
  };

  const openEditModal = (driver: any) => {
    setEditingDriver(driver);
    form.reset({
      fullName: driver.fullName || '',
      licenceNumber: driver.licenceNumber || '',
      dateOfExpiry: driver.dateOfExpiry || '',
      driverClass: driver.driverClass || 'Private',
      assignedVehicle: driver.assignedVehicle || '',
      status: driver.status || 'ACTIVE',
    });
    setIsEditModalOpen(true);
  };

  const onSubmit = (data: EditFormValues) => {
    if (editingDriver) {
      saveDrivers(drivers.map(d => {
        if (d.id === editingDriver.id) {
          let sbg = d.statusBadgeBg;
          let st = d.statusBadgeText;
          if (data.status === 'ACTIVE') {
            sbg = 'bg-[#e6f4f1]'; st = 'text-[#006650]';
          } else if (data.status === 'INACTIVE') {
            sbg = 'bg-gray-100'; st = 'text-gray-500';
          }
          
          return {
            ...d,
            ...data,
            statusBadgeBg: sbg,
            statusBadgeText: st,
          };
        }
        return d;
      }));
    }
    setIsEditModalOpen(false);
  };

  return (
    <div className="flex-1 p-4 md:p-8 overflow-auto font-poppins">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900 mb-1">Driver Registry</h1>
          <p className="text-gray-500 text-sm">All registered LASU fleet drivers — {drivers.length} total</p>
        </div>
        <Link 
          href="/admin/drivers/register" 
          className="bg-[#006650] text-white px-5 py-2.5 rounded-lg text-sm font-bold flex items-center space-x-2 hover:bg-[#004d3d] transition-colors shadow-sm"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span>Register New Driver</span>
        </Link>
      </div>

      {/* Search Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 mb-6">
        <label className="text-xs font-semibold text-gray-700 mb-2 block">Search Drivers</label>
        <div className="relative">
          <Input 
            type="text" 
            placeholder="Name, employee ID or licence number..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* Drivers List */}
      <div className="space-y-4">
        {filteredDrivers.map((driver, idx) => (
          <div key={driver.id || idx} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex justify-between items-start border-b border-gray-100 pb-5 mb-5">
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-full ${driver.initialsBg || 'bg-[#e6f4f1]'} ${driver.initialsColor || 'text-[#006650]'} flex items-center justify-center font-bold text-lg`}>
                  {driver.initials}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">{driver.fullName}</h3>
                  <p className="text-gray-500 text-xs mt-0.5">{driver.employeeId} · {driver.phone}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`${driver.statusBadgeBg || 'bg-[#e6f4f1]'} ${driver.statusBadgeText || 'text-[#006650]'} text-[10px] font-bold px-2.5 py-1 rounded tracking-wide uppercase`}>
                  {driver.status}
                </span>
                {driver.licenceExpired && (
                  <span className="bg-[#fee2e2] text-red-600 text-[10px] font-bold px-2.5 py-1 rounded tracking-wide uppercase">
                    LICENCE EXPIRED
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">LICENCE NO.</p>
                <p className="font-bold text-gray-900 text-sm">{driver.licenceNumber}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">EXPIRY</p>
                <p className="font-bold text-gray-900 text-sm">{driver.dateOfExpiry}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">CLASS</p>
                <p className="font-bold text-gray-900 text-sm">{driver.driverClass || 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">VEHICLE</p>
                <p className="font-bold text-gray-900 text-sm">{driver.assignedVehicle || 'None'}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">TRIPS</p>
                <p className="font-bold text-gray-900 text-sm">{driver.trips || '0'}</p>
              </div>
            </div>

            <div className="flex space-x-3">
              <button 
                onClick={() => openEditModal(driver)}
                className="px-5 py-2 rounded-lg text-xs font-bold text-[#006650] bg-[#f0f9f6] border border-[#b3d7cd] hover:bg-[#e6f4f1] transition-colors"
              >
                Edit Driver
              </button>
              <button 
                onClick={() => handleRemove(driver.id)}
                className="px-5 py-2 rounded-lg text-xs font-bold text-red-600 bg-[#fff5f5] border border-[#fecaca] hover:bg-red-50 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        {filteredDrivers.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-10 text-center text-gray-500 text-sm">
            No drivers found matching your search.
          </div>
        )}
      </div>

      {/* Edit Driver Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[550px] p-0 overflow-hidden rounded-2xl border-none">
          <div className="bg-[#006650] px-6 py-4">
            <DialogTitle className="text-white text-lg font-bold">
              Edit Driver Details
            </DialogTitle>
          </div>
          <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 bg-gray-50 space-y-4">
            
            <div className="flex flex-col space-y-1.5">
              <label className="text-[13px] font-bold text-gray-900">Full Name <span className="text-destructive">*</span></label>
              <Input 
                type="text" 
                className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${form.formState.errors.fullName ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                {...form.register('fullName')}
              />
              {form.formState.errors.fullName && <p className="text-destructive text-[10px]">{form.formState.errors.fullName.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col space-y-1.5">
                <label className="text-[13px] font-bold text-gray-900">Licence Number <span className="text-destructive">*</span></label>
                <Input 
                  type="text" 
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${form.formState.errors.licenceNumber ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  {...form.register('licenceNumber')}
                />
                {form.formState.errors.licenceNumber && <p className="text-destructive text-[10px]">{form.formState.errors.licenceNumber.message}</p>}
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-[13px] font-bold text-gray-900">Date of Expiry <span className="text-destructive">*</span></label>
                <Input 
                  type="date" 
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white text-gray-600 ${form.formState.errors.dateOfExpiry ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  {...form.register('dateOfExpiry')}
                />
                {form.formState.errors.dateOfExpiry && <p className="text-destructive text-[10px]">{form.formState.errors.dateOfExpiry.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col space-y-1.5">
                <label className="text-[13px] font-bold text-gray-900">Class <span className="text-destructive">*</span></label>
                <select 
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${form.formState.errors.driverClass ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  {...form.register('driverClass')}
                >
                  <option value="Private">Private</option>
                  <option value="Commercial">Commercial</option>
                </select>
                {form.formState.errors.driverClass && <p className="text-destructive text-[10px]">{form.formState.errors.driverClass.message}</p>}
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-[13px] font-bold text-gray-900">Status <span className="text-destructive">*</span></label>
                <select 
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${form.formState.errors.status ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  {...form.register('status')}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </select>
                {form.formState.errors.status && <p className="text-destructive text-[10px]">{form.formState.errors.status.message}</p>}
              </div>
            </div>

            <div className="flex flex-col space-y-1.5">
              <label className="text-[13px] font-bold text-gray-900">Assigned Vehicle</label>
              <Input 
                type="text" 
                className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${form.formState.errors.assignedVehicle ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                {...form.register('assignedVehicle')}
              />
              {form.formState.errors.assignedVehicle && <p className="text-destructive text-[10px]">{form.formState.errors.assignedVehicle.message}</p>}
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-5 py-2.5 rounded-lg font-bold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 transition-colors text-sm">Cancel</button>
              <button type="submit" disabled={!form.formState.isValid} className="bg-[#006650] text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-[#004d3d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">Save Changes</button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
