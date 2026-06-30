"use client";

import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

const editVehicleSchema = z.object({
  status: z.string().min(1, 'Required'),
  mileage: z.string().optional(),
});

type EditFormValues = z.infer<typeof editVehicleSchema>;

const initialVehicles = [
  {
    id: 'VH001',
    make: 'Toyota',
    model: 'Hiace Bus',
    plateNumber: 'KJA-204-AA',
    year: '2020',
    type: 'Bus',
    class: 'Commercial',
    mileage: '45,200 km',
    insurance: '2025-08-01',
    status: 'ACTIVE'
  },
  {
    id: 'VH002',
    make: 'Ford',
    model: 'Ranger Pickup',
    plateNumber: 'KJA-881-BB',
    year: '2019',
    type: 'Truck',
    class: 'Private',
    mileage: 'N/A',
    insurance: '2025-06-15',
    status: 'ACTIVE'
  },
  {
    id: 'VH003',
    make: 'Toyota',
    model: 'Camry Saloon',
    plateNumber: 'KJA-556-CC',
    year: '2021',
    type: 'SUV',
    class: 'Private',
    mileage: 'N/A',
    insurance: '2025-12-01',
    status: 'UNDER MAINTENANCE'
  },
  {
    id: 'VH004',
    make: 'Mitsubishi',
    model: 'Pajero SUV',
    plateNumber: 'KJA-113-DD',
    year: '2018',
    type: 'SUV',
    class: 'Commercial',
    mileage: '88,400 km',
    insurance: '2025-03-30',
    status: 'DECOMMISSIONED'
  }
];

export default function VehicleRegistry() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem('vms_vehicles');
    if (stored) {
      setVehicles(JSON.parse(stored));
    } else {
      setVehicles(initialVehicles);
      localStorage.setItem('vms_vehicles', JSON.stringify(initialVehicles));
    }
  }, []);

  const saveVehicles = (newVehicles: any[]) => {
    setVehicles(newVehicles);
    localStorage.setItem('vms_vehicles', JSON.stringify(newVehicles));
  };

  const form = useForm<EditFormValues>({
    resolver: zodResolver(editVehicleSchema),
    mode: 'onChange',
  });

  const filteredVehicles = vehicles.filter(v => {
    const term = searchQuery.toLowerCase();
    const matchesSearch = v.make?.toLowerCase().includes(term) || 
                          v.model?.toLowerCase().includes(term) || 
                          v.plateNumber?.toLowerCase().includes(term);
    
    const matchesStatus = statusFilter === 'All Statuses' || v.status?.toUpperCase() === statusFilter.toUpperCase();

    return matchesSearch && matchesStatus;
  });

  const handleRemove = (id: string) => {
    if (confirm("Are you sure you want to completely remove this vehicle's record?")) {
      saveVehicles(vehicles.filter(v => v.id !== id));
    }
  };

  const openEditModal = (vehicle: any) => {
    setEditingVehicle(vehicle);
    form.reset({
      status: vehicle.status?.toUpperCase() || 'ACTIVE',
      mileage: vehicle.mileage ? vehicle.mileage.replace(' km', '').replace(/,/g, '') : '',
    });
    setIsEditModalOpen(true);
  };

  const onSubmit = (data: EditFormValues) => {
    if (editingVehicle) {
      saveVehicles(vehicles.map(v => {
        if (v.id === editingVehicle.id) {
          return {
            ...v,
            status: data.status,
            mileage: v.class === 'Private' ? 'N/A' : (data.mileage ? Number(data.mileage).toLocaleString() + ' km' : '0 km')
          };
        }
        return v;
      }));
    }
    setIsEditModalOpen(false);
  };

  const getStatusBadge = (status: string) => {
    const st = status?.toUpperCase() || 'ACTIVE';
    if (st === 'ACTIVE') return <span className="bg-[#e6f4f1] text-primary text-[10px] font-bold px-2.5 py-1 rounded tracking-wide uppercase">ACTIVE</span>;
    if (st === 'UNDER MAINTENANCE') return <span className="bg-[#fff4e6] text-[#cc7a00] text-[10px] font-bold px-2.5 py-1 rounded tracking-wide uppercase">UNDER MAINTENANCE</span>;
    return <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2.5 py-1 rounded tracking-wide uppercase">DECOMMISSIONED</span>;
  };

  return (
    <div className="flex-1 p-4 md:p-8 overflow-auto font-poppins">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900 mb-1">Vehicle Registry</h1>
          <p className="text-gray-500 text-sm">All LASU fleet vehicles — {vehicles.length} total</p>
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 mb-6 flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Search</label>
          <div className="relative">
            <input 
              type="text" 
              placeholder="Make, model or plate number..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-3 pr-10 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
        </div>
        <div className="w-full md:w-64">
          <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Status</label>
          <div className="relative">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-3 pr-10 py-2.5 rounded-lg border border-gray-200 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-white"
            >
              <option value="All Statuses">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="UNDER MAINTENANCE">Under Maintenance</option>
              <option value="DECOMMISSIONED">Decommissioned</option>
            </select>
            <ChevronDown size={16} className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-primary text-white text-[11px] uppercase tracking-wider">
                <th className="px-5 py-4 font-semibold whitespace-nowrap">ID</th>
                <th className="px-5 py-4 font-semibold whitespace-nowrap">MAKE & MODEL</th>
                <th className="px-5 py-4 font-semibold whitespace-nowrap">PLATE NO.</th>
                <th className="px-5 py-4 font-semibold whitespace-nowrap">YEAR</th>
                <th className="px-5 py-4 font-semibold whitespace-nowrap">TYPE</th>
                <th className="px-5 py-4 font-semibold whitespace-nowrap">CLASS</th>
                <th className="px-5 py-4 font-semibold whitespace-nowrap">MILEAGE</th>
                <th className="px-5 py-4 font-semibold whitespace-nowrap">INSURANCE</th>
                <th className="px-5 py-4 font-semibold whitespace-nowrap">STATUS</th>
                <th className="px-5 py-4 font-semibold whitespace-nowrap text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="text-[13px] text-gray-700 divide-y divide-gray-100">
              {filteredVehicles.map((vehicle, idx) => (
                <tr key={vehicle.id || idx} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-5 py-4 text-gray-400 font-medium whitespace-nowrap">{vehicle.id}</td>
                  <td className="px-5 py-4 font-bold text-gray-900 leading-tight">
                    {vehicle.make}<br/>
                    <span className="font-normal text-gray-600">{vehicle.model}</span>
                  </td>
                  <td className="px-5 py-4 text-primary font-semibold tracking-wider leading-tight whitespace-nowrap">
                    {vehicle.plateNumber}
                  </td>
                  <td className="px-5 py-4 text-gray-600">{vehicle.year}</td>
                  <td className="px-5 py-4">
                    <span className="bg-blue-50 text-blue-600 font-bold text-[10px] px-2.5 py-1 rounded tracking-wide uppercase">{vehicle.type}</span>
                  </td>
                  <td className="px-5 py-4 text-gray-600 capitalize">{vehicle.class}</td>
                  <td className="px-5 py-4 text-gray-600 leading-tight whitespace-nowrap">{vehicle.mileage}</td>
                  <td className="px-5 py-4 font-semibold text-red-600 whitespace-nowrap">{vehicle.insurance}</td>
                  <td className="px-5 py-4">
                    {getStatusBadge(vehicle.status)}
                  </td>
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => openEditModal(vehicle)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#f0f9f6] text-[#006650] hover:bg-[#e6f4f1] transition-colors text-xs font-bold"
                      >
                        <Edit size={14} /> Edit
                      </button>
                      <button 
                        onClick={() => handleRemove(vehicle.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#fff5f5] text-red-600 hover:bg-red-50 transition-colors text-xs font-bold"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredVehicles.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-5 py-10 text-center text-gray-500">
                    No vehicles found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Vehicle Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden rounded-2xl border-none">
          <div className="bg-[#006650] px-6 py-4">
            <DialogTitle className="text-white text-lg font-bold">
              Update Vehicle
            </DialogTitle>
          </div>
          <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 bg-gray-50 space-y-4">
            
            <div className="flex flex-col space-y-1.5">
              <label className="text-[13px] font-bold text-gray-900">Status <span className="text-destructive">*</span></label>
              <select 
                className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${form.formState.errors.status ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                {...form.register('status')}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="UNDER MAINTENANCE">UNDER MAINTENANCE</option>
                <option value="DECOMMISSIONED">DECOMMISSIONED</option>
              </select>
              {form.formState.errors.status && <p className="text-destructive text-[10px]">{form.formState.errors.status.message}</p>}
            </div>

            <div className="flex flex-col space-y-1.5">
              <label className="text-[13px] font-bold text-gray-900">Current Mileage (km)</label>
              <Input 
                type="number" 
                disabled={editingVehicle?.class === 'Private'}
                className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${form.formState.errors.mileage ? 'border-destructive' : 'border-gray-200'} ${editingVehicle?.class === 'Private' ? 'bg-gray-100 opacity-60 cursor-not-allowed' : ''} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                {...form.register('mileage')}
                placeholder={editingVehicle?.class === 'Private' ? "N/A" : "e.g. 45200"}
              />
              {editingVehicle?.class === 'Private' && (
                <p className="text-[11px] text-gray-500 mt-1">Mileage tracking is disabled for private vehicles.</p>
              )}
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