"use client";

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus, Search, Car, Edit2, Trash2, ArrowRight, AlertTriangle } from 'lucide-react';
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Schemas
const maintSchema = z.object({
  vehicleId: z.string().min(1, 'Vehicle is required'),
  title: z.string().min(1, 'Title is required'),
  type: z.string().min(1, 'Type is required'),
  mechanic: z.string().min(1, 'Mechanic is required'),
  priority: z.string().min(1, 'Priority is required'),
  dueDate: z.string().min(1, 'Due Date is required'),
});

const vehicleUpdateSchema = z.object({
  status: z.string().min(1, 'Status is required'),
  mileage: z.string().min(1, 'Mileage is required'),
});

type MaintFormValues = z.infer<typeof maintSchema>;
type VehicleUpdateValues = z.infer<typeof vehicleUpdateSchema>;

// Mock State
const initialVehicles = [
  { id: 'VH001', plate: 'KJA-204-AA', status: 'Active', mileage: '45200' },
  { id: 'VH002', plate: 'KJA-881-BB', status: 'Under Maintenance', mileage: '62100' },
  { id: 'VH003', plate: 'KJA-556-CC', status: 'Active', mileage: '29800' },
  { id: 'VH004', plate: 'KJA-113-DD', status: 'Active', mileage: '88400' },
];

const initialMaintenance = [
  { id: 'M1', vehicleId: 'VH002', title: 'Brake Pad Replacement', type: 'Repair', mechanic: 'Ade O.', priority: 'High', status: 'In Progress', dueDate: '2025-05-15' },
  { id: 'M2', vehicleId: 'VH001', title: 'Quarterly Servicing', type: 'Routine', mechanic: 'Tunde B.', priority: 'Medium', status: 'Pending', dueDate: '2025-05-20' },
  { id: 'M3', vehicleId: 'VH003', title: 'Tire Alignment', type: 'Inspection', mechanic: 'Chidi E.', priority: 'Low', status: 'Scheduled', dueDate: '2025-05-18' },
];

export default function MaintenancePage() {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [maintenance, setMaintenance] = useState(initialMaintenance);
  const [searchQuery, setSearchQuery] = useState('');

  const [isMaintModalOpen, setIsMaintModalOpen] = useState(false);
  const [editingMaint, setEditingMaint] = useState<any>(null);

  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<any>(null);

  // Forms
  const maintForm = useForm<MaintFormValues>({
    resolver: zodResolver(maintSchema),
    mode: 'onChange',
  });

  const vehicleForm = useForm<VehicleUpdateValues>({
    resolver: zodResolver(vehicleUpdateSchema),
    mode: 'onChange',
  });

  // Maint Modal Logic
  const openMaintModal = (record?: any) => {
    if (record) {
      setEditingMaint(record);
      maintForm.reset({
        vehicleId: record.vehicleId,
        title: record.title,
        type: record.type,
        mechanic: record.mechanic,
        priority: record.priority,
        dueDate: record.dueDate,
      });
    } else {
      setEditingMaint(null);
      maintForm.reset({
        vehicleId: '',
        title: '',
        type: '',
        mechanic: '',
        priority: 'Medium',
        dueDate: '',
      });
    }
    setIsMaintModalOpen(true);
  };

  const onMaintSubmit = (data: MaintFormValues) => {
    if (editingMaint) {
      setMaintenance(prev => prev.map(m => m.id === editingMaint.id ? { ...m, ...data } : m));
    } else {
      const newRecord = {
        id: 'M' + Date.now(),
        ...data,
        status: 'Pending'
      };
      setMaintenance(prev => [...prev, newRecord]);
    }
    setIsMaintModalOpen(false);
  };

  const deleteMaint = (id: string) => {
    setMaintenance(prev => prev.filter(m => m.id !== id));
  };

  // Kanban Cycle Logic
  const updateVehicleState = (vId: string, status: string, mileage?: string) => {
    setVehicles(prev => prev.map(v => {
      if (v.id === vId) {
        return { ...v, status, mileage: mileage || v.mileage };
      }
      return v;
    }));
  };

  const handleCycleStatus = (id: string) => {
    setMaintenance(prev => {
      return prev.map(record => {
        if (record.id === id) {
          let nextStatus = record.status;
          if (record.status === 'Pending') nextStatus = 'Scheduled';
          else if (record.status === 'Scheduled') nextStatus = 'In Progress';
          else if (record.status === 'In Progress') nextStatus = 'Completed';
          
          if (nextStatus === 'In Progress') {
            updateVehicleState(record.vehicleId, 'Under Maintenance');
          } else if (nextStatus === 'Completed') {
            updateVehicleState(record.vehicleId, 'Active');
          }

          return { ...record, status: nextStatus };
        }
        return record;
      });
    });
  };

  // Vehicle Modal Logic
  const openVehicleModal = (vId: string) => {
    const v = vehicles.find(x => x.id === vId);
    if (v) {
      setEditingVehicle(v);
      vehicleForm.reset({
        status: v.status,
        mileage: v.mileage,
      });
      setIsVehicleModalOpen(true);
    }
  };

  const onVehicleSubmit = (data: VehicleUpdateValues) => {
    if (editingVehicle) {
      updateVehicleState(editingVehicle.id, data.status, data.mileage);
    }
    setIsVehicleModalOpen(false);
  };

  const getPlate = (vId: string) => vehicles.find(v => v.id === vId)?.plate || 'Unknown';

  const filteredHistory = maintenance.filter(m => {
    const term = searchQuery.toLowerCase();
    const plate = getPlate(m.vehicleId).toLowerCase();
    return m.title.toLowerCase().includes(term) || m.mechanic.toLowerCase().includes(term) || plate.includes(term);
  });

  const columns = ['Pending', 'Scheduled', 'In Progress', 'Completed'];
  
  const getColColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-gray-100/50 border-gray-200';
      case 'Scheduled': return 'bg-blue-50/50 border-blue-100';
      case 'In Progress': return 'bg-orange-50/50 border-orange-100';
      case 'Completed': return 'bg-green-50/50 border-green-100';
      default: return 'bg-white';
    }
  };

  const getBadgeColor = (type: string, val: string) => {
    if (type === 'priority') {
      if (val === 'High') return 'bg-red-100 text-red-600';
      if (val === 'Medium') return 'bg-yellow-100 text-yellow-700';
      return 'bg-blue-100 text-blue-600';
    }
    if (type === 'type') {
      if (val === 'Repair') return 'bg-purple-100 text-purple-700';
      if (val === 'Routine') return 'bg-green-100 text-green-700';
      return 'bg-gray-100 text-gray-700';
    }
    return 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="flex-1 p-4 md:p-8 overflow-auto font-poppins">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900 mb-1">Maintenance Board</h1>
          <p className="text-gray-500 text-sm">Track and manage fleet maintenance schedules</p>
        </div>
        <button 
          onClick={() => openMaintModal()}
          className="bg-[#006650] text-white px-5 py-2.5 rounded-lg text-sm font-bold flex items-center space-x-2 hover:bg-[#004d3d] transition-colors shadow-sm"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span>Log New Maintenance</span>
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {columns.map(col => (
          <div key={col} className={`rounded-2xl border ${getColColor(col)} flex flex-col h-[600px] overflow-hidden`}>
            <div className="p-4 border-b border-inherit bg-white/50 backdrop-blur-sm flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wide">{col}</h3>
              <span className="bg-white border border-gray-200 text-gray-600 text-xs font-bold px-2 py-0.5 rounded-full">
                {maintenance.filter(m => m.status === col).length}
              </span>
            </div>
            <div className="p-3 flex-1 overflow-y-auto space-y-3 custom-scrollbar">
              {maintenance.filter(m => m.status === col).map(record => (
                <div key={record.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative group">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-gray-900 text-[13px] bg-gray-100 px-2 py-0.5 rounded uppercase tracking-wider">{getPlate(record.vehicleId)}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${getBadgeColor('priority', record.priority)}`}>{record.priority}</span>
                  </div>
                  
                  <h4 className="font-bold text-gray-800 mb-1 text-sm leading-tight">{record.title}</h4>
                  
                  <div className="flex items-center space-x-2 mb-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${getBadgeColor('type', record.type)}`}>{record.type}</span>
                  </div>

                  <div className="text-xs text-gray-500 mb-4 space-y-1">
                    <div className="flex justify-between">
                      <span>Mechanic:</span>
                      <span className="font-semibold text-gray-700">{record.mechanic}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Due:</span>
                      <span className="font-semibold text-gray-700">{record.dueDate}</span>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                    <div className="flex space-x-1">
                      <button onClick={() => openMaintModal(record)} className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors" title="Edit Maintenance">
                        <Edit2 size={15} />
                      </button>
                      <button onClick={() => openVehicleModal(record.vehicleId)} className="p-1.5 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors" title="Update Vehicle Status">
                        <Car size={15} />
                      </button>
                    </div>
                    
                    {record.status !== 'Completed' && (
                      <button 
                        onClick={() => handleCycleStatus(record.id)} 
                        className="bg-gray-100 text-gray-600 hover:bg-primary hover:text-white p-1.5 rounded-lg transition-colors" 
                        title="Move to next status"
                      >
                        <ArrowRight size={15} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* History Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col mb-8">
        <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-base font-bold text-gray-900">Maintenance History</h2>
          <div className="relative w-full md:w-64">
            <Input 
              type="text" 
              placeholder="Search history..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400 pointer-events-none" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-[11px] uppercase tracking-wider border-b border-gray-100">
                <th className="px-5 py-3 font-semibold whitespace-nowrap">Vehicle</th>
                <th className="px-5 py-3 font-semibold whitespace-nowrap">Task</th>
                <th className="px-5 py-3 font-semibold whitespace-nowrap">Mechanic</th>
                <th className="px-5 py-3 font-semibold whitespace-nowrap">Status</th>
                <th className="px-5 py-3 font-semibold whitespace-nowrap">Due Date</th>
                <th className="px-5 py-3 font-semibold whitespace-nowrap text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-[13px] text-gray-700 divide-y divide-gray-100">
              {filteredHistory.map(record => (
                <tr key={record.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3 font-bold text-gray-900">{getPlate(record.vehicleId)}</td>
                  <td className="px-5 py-3">
                    <div className="font-semibold text-gray-900">{record.title}</div>
                    <div className="text-[11px] text-gray-500">{record.type}</div>
                  </td>
                  <td className="px-5 py-3">{record.mechanic}</td>
                  <td className="px-5 py-3">
                    <span className="bg-gray-100 text-gray-700 text-[10px] font-bold px-2 py-1 rounded tracking-wide uppercase">{record.status}</span>
                  </td>
                  <td className="px-5 py-3 font-medium text-gray-500">{record.dueDate}</td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex justify-end space-x-1">
                      <button onClick={() => openMaintModal(record)} className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => openVehicleModal(record.vehicleId)} className="p-1.5 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors">
                        <Car size={16} />
                      </button>
                      <button onClick={() => deleteMaint(record.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredHistory.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-gray-500 text-sm">No maintenance records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Maintenance Form Modal */}
      <Dialog open={isMaintModalOpen} onOpenChange={setIsMaintModalOpen}>
        <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden rounded-2xl border-none">
          <div className="bg-[#006650] px-6 py-4">
            <DialogTitle className="text-white text-lg font-bold">
              {editingMaint ? 'Edit Maintenance Record' : 'Log New Maintenance'}
            </DialogTitle>
          </div>
          <form onSubmit={maintForm.handleSubmit(onMaintSubmit)} className="p-6 bg-gray-50">
            <div className="space-y-4">
              <div className="flex flex-col space-y-1.5">
                <label className="text-[13px] font-bold text-gray-900">Vehicle <span className="text-destructive">*</span></label>
                <select 
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${maintForm.formState.errors.vehicleId ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  {...maintForm.register('vehicleId')}
                >
                  <option value="">— Select Vehicle —</option>
                  {vehicles.map(v => <option key={v.id} value={v.id}>{v.plate} ({v.status})</option>)}
                </select>
                {maintForm.formState.errors.vehicleId && <p className="text-destructive text-[10px]">{maintForm.formState.errors.vehicleId.message}</p>}
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-[13px] font-bold text-gray-900">Task Title <span className="text-destructive">*</span></label>
                <Input 
                  type="text" 
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${maintForm.formState.errors.title ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  {...maintForm.register('title')}
                />
                {maintForm.formState.errors.title && <p className="text-destructive text-[10px]">{maintForm.formState.errors.title.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1.5">
                  <label className="text-[13px] font-bold text-gray-900">Type <span className="text-destructive">*</span></label>
                  <select 
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${maintForm.formState.errors.type ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                    {...maintForm.register('type')}
                  >
                    <option value="">— Select —</option>
                    <option value="Repair">Repair</option>
                    <option value="Routine">Routine</option>
                    <option value="Inspection">Inspection</option>
                  </select>
                  {maintForm.formState.errors.type && <p className="text-destructive text-[10px]">{maintForm.formState.errors.type.message}</p>}
                </div>
                <div className="flex flex-col space-y-1.5">
                  <label className="text-[13px] font-bold text-gray-900">Priority <span className="text-destructive">*</span></label>
                  <select 
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${maintForm.formState.errors.priority ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                    {...maintForm.register('priority')}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                  {maintForm.formState.errors.priority && <p className="text-destructive text-[10px]">{maintForm.formState.errors.priority.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1.5">
                  <label className="text-[13px] font-bold text-gray-900">Mechanic <span className="text-destructive">*</span></label>
                  <Input 
                    type="text" 
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${maintForm.formState.errors.mechanic ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                    {...maintForm.register('mechanic')}
                  />
                  {maintForm.formState.errors.mechanic && <p className="text-destructive text-[10px]">{maintForm.formState.errors.mechanic.message}</p>}
                </div>
                <div className="flex flex-col space-y-1.5">
                  <label className="text-[13px] font-bold text-gray-900">Due Date <span className="text-destructive">*</span></label>
                  <Input 
                    type="date" 
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white text-gray-600 ${maintForm.formState.errors.dueDate ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                    {...maintForm.register('dueDate')}
                  />
                  {maintForm.formState.errors.dueDate && <p className="text-destructive text-[10px]">{maintForm.formState.errors.dueDate.message}</p>}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <button type="button" onClick={() => setIsMaintModalOpen(false)} className="px-5 py-2.5 rounded-lg font-bold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 transition-colors text-sm">Cancel</button>
              <button type="submit" className="bg-[#006650] text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-[#004d3d] transition-colors">Save Record</button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Vehicle Update Modal */}
      <Dialog open={isVehicleModalOpen} onOpenChange={setIsVehicleModalOpen}>
        <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden rounded-2xl border-none">
          <div className="bg-gray-900 px-6 py-4">
            <DialogTitle className="text-white text-lg font-bold flex items-center gap-2">
              <Car size={20} /> Edit Vehicle State
            </DialogTitle>
          </div>
          <form onSubmit={vehicleForm.handleSubmit(onVehicleSubmit)} className="p-6 bg-gray-50">
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6 flex gap-3">
              <AlertTriangle className="text-orange-500 flex-shrink-0" size={20} />
              <p className="text-orange-800 text-xs leading-relaxed">
                <strong>Immediate Effect.</strong> Modifying the status here will immediately update the vehicle's availability across the system, overriding the maintenance schedule sync.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col space-y-1.5">
                <label className="text-[13px] font-bold text-gray-900">Vehicle Status <span className="text-destructive">*</span></label>
                <select 
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${vehicleForm.formState.errors.status ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  {...vehicleForm.register('status')}
                >
                  <option value="Active">Active</option>
                  <option value="Under Maintenance">Under Maintenance</option>
                  <option value="Decommissioned">Decommissioned</option>
                </select>
                {vehicleForm.formState.errors.status && <p className="text-destructive text-[10px]">{vehicleForm.formState.errors.status.message}</p>}
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-[13px] font-bold text-gray-900">Current Mileage (km) <span className="text-destructive">*</span></label>
                <Input 
                  type="number" 
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${vehicleForm.formState.errors.mileage ? 'border-destructive' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  {...vehicleForm.register('mileage')}
                />
                {vehicleForm.formState.errors.mileage && <p className="text-destructive text-[10px]">{vehicleForm.formState.errors.mileage.message}</p>}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <button type="button" onClick={() => setIsVehicleModalOpen(false)} className="px-5 py-2.5 rounded-lg font-bold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 transition-colors text-sm">Cancel</button>
              <button type="submit" className="bg-gray-900 text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors">Update Vehicle</button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}