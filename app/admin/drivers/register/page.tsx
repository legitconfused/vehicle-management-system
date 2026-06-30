"use client";

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Calendar } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { useRouter } from 'next/navigation';

const baseRegisterDriverSchema = z.object({
  fullName: z.string().min(1, 'Required'),
  employeeId: z.string().min(1, 'Required'),
  gender: z.string().optional(),
  dateOfBirth: z.string().optional(),
  phoneNumber: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  address: z.string().optional(),

  licenceNumber: z.string().min(1, 'Required'),
  licenceClass: z.string().optional(),
  dateOfIssue: z.string().optional(),
  dateOfExpiry: z.string().optional(),
  issuingState: z.string().optional(),
  yearsOfExperience: z.string().optional(),

  driverClass: z.enum(['Private', 'Commercial'], { required_error: 'Required' }),
  assignedVehicle: z.string().optional(),
  driverStatus: z.string().optional(),
  notes: z.string().optional(),
});

const registerDriverSchema = baseRegisterDriverSchema.superRefine((data, ctx) => {
  if (data.driverClass === 'Commercial' && !data.assignedVehicle) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Vehicle assignment is required for Commercial drivers',
      path: ['assignedVehicle'],
    });
  }
});

type FormValues = z.infer<typeof registerDriverSchema>;

const InputField = ({ label, name, required = false, placeholder, type = "text", helpText , register, errors}: any) => (
  <div className="flex flex-col space-y-1.5 w-full">
    <label className="text-[13px] font-bold text-gray-900">
      {label}{required && <span className="text-destructive ml-0.5">*</span>}
    </label>
    {helpText && <p className="text-[11px] text-gray-500 mb-0.5">{helpText}</p>}
    <Input
      type={type}
      placeholder={placeholder}
      className={`w-full px-3 py-2.5 rounded-lg border text-sm placeholder:text-gray-400 ${
        errors[name as keyof FormValues] ? 'border-destructive' : 'border-gray-200'
      } focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors`}
      {...register(name as keyof FormValues)}
    />
    {errors[name as keyof FormValues] && (
      <p className="text-destructive text-[10px] mt-0.5">{errors[name as keyof FormValues]?.message}</p>
    )}
  </div>
);

const SelectField = ({ label, name, required = false, options, helpText , register, errors}: any) => (
  <div className="flex flex-col space-y-1.5 w-full">
    <label className="text-[13px] font-bold text-gray-900">
      {label}{required && <span className="text-destructive ml-0.5">*</span>}
    </label>
    {helpText && <p className="text-[11px] text-gray-500 mb-0.5">{helpText}</p>}
    <select
      className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white ${
        errors[name as keyof FormValues] ? 'border-destructive' : 'border-gray-200'
      } focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors`}
      {...register(name as keyof FormValues)}
    >
      <option value="">— Select —</option>
      {options.map((opt: string) => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
    {errors[name as keyof FormValues] && (
      <p className="text-destructive text-[10px] mt-0.5">{errors[name as keyof FormValues]?.message}</p>
    )}
  </div>
);

const DateField = ({ label, name, helpText , register, errors}: any) => (
  <div className="flex flex-col space-y-1.5 w-full">
    <label className="text-[13px] font-bold text-gray-900">{label}</label>
    {helpText && <p className="text-[11px] text-gray-500 mb-0.5">{helpText}</p>}
    <div className="relative">
      <Input
        type="date"
        className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none text-gray-600"
        {...register(name as keyof FormValues)}
      />
      <Calendar size={16} className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
    </div>
  </div>
);

const DataListField = ({ label, name, required = false, listId, options, placeholder, helpText , register, errors}: any) => (
  <div className="flex flex-col space-y-1.5 w-full">
    <label className="text-[13px] font-bold text-gray-900">
      {label}{required && <span className="text-destructive ml-0.5">*</span>}
    </label>
    {helpText && <p className="text-[11px] text-gray-500 mb-0.5">{helpText}</p>}
    <Input
      list={listId}
      placeholder={placeholder}
      className={`w-full px-3 py-2.5 rounded-lg border text-sm placeholder:text-gray-400 ${
        errors[name as keyof FormValues] ? 'border-destructive' : 'border-gray-200'
      } focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors`}
      {...register(name as keyof FormValues)}
    />
    <datalist id={listId}>
      {options.map((opt: string) => (
        <option key={opt} value={opt} />
      ))}
    </datalist>
    {errors[name as keyof FormValues] && (
      <p className="text-destructive text-[10px] mt-0.5">{errors[name as keyof FormValues]?.message}</p>
    )}
  </div>
);

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'Federal Capital Territory', 
  'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 
  'Yobe', 'Zamfara'
];

export default function RegisterDriver() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<FormValues>({
    resolver: zodResolver(registerDriverSchema),
    mode: 'onChange',
    defaultValues: {
      driverStatus: 'Active',
      driverClass: 'Private'
    }
  });

  const getInitials = (name: string) => {
    if (!name) return '?';
    const names = name.trim().split(' ');
    if (names.length >= 2) {
      return (names[0][0] + names[names.length - 1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  const onSubmit = (data: FormValues) => {
    const newDriver = {
      id: 'D' + Date.now(),
      initials: getInitials(data.fullName),
      initialsBg: data.driverClass === 'Commercial' ? 'bg-[#e6f4f1]' : 'bg-gray-100',
      initialsColor: data.driverClass === 'Commercial' ? 'text-[#006650]' : 'text-[#006650]/60',
      fullName: data.fullName,
      employeeId: data.employeeId,
      phone: data.phoneNumber,
      status: data.driverStatus?.toUpperCase() || 'ACTIVE',
      statusBadgeBg: data.driverStatus?.toUpperCase() === 'ACTIVE' ? 'bg-[#e6f4f1]' : 'bg-gray-100',
      statusBadgeText: data.driverStatus?.toUpperCase() === 'ACTIVE' ? 'text-[#006650]' : 'text-gray-500',
      licenceExpired: false,
      licenceNumber: data.licenceNumber,
      dateOfExpiry: data.dateOfExpiry,
      driverClass: data.driverClass,
      assignedVehicle: data.assignedVehicle ? data.assignedVehicle.split(' ')[0] : 'None',
      trips: '0'
    };

    const stored = localStorage.getItem('vms_drivers');
    const existing = stored ? JSON.parse(stored) : [];
    const updated = [newDriver, ...existing];
    localStorage.setItem('vms_drivers', JSON.stringify(updated));
    
    router.push('/admin/drivers');
  };

  const namePreview = watch('fullName');
  const idPreview = watch('employeeId');
  const phonePreview = watch('phoneNumber');
  const licencePreview = watch('licenceNumber');
  const classPreview = watch('driverClass');
  const expiryPreview = watch('dateOfExpiry');
  const vehiclePreview = watch('assignedVehicle');
  const statusPreview = watch('driverStatus');
  const watchDriverClass = watch('driverClass');

  return (
    <div className="flex-1 p-4 md:p-8 overflow-auto font-poppins">
      <div className="mb-8">
        <h1 className="text-[28px] font-bold text-gray-900 mb-1">Register New Driver</h1>
        <p className="text-gray-500 text-sm">Add a driver to the LASU fleet — starred fields required</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Column: Form */}
        <div className="flex-1 space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            {/* Section 1 */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-[13px] font-bold text-[#006650] tracking-wide uppercase border-b border-gray-100 pb-3 mb-5">
                1 — Personal Information
              </h2>
              
              <div className="mb-5">
                <InputField register={register} errors={errors} label="Full Name" name="fullName" required placeholder="e.g. Adeyemi Taiwo" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <InputField register={register} errors={errors} label="Employee / Staff ID" name="employeeId" required placeholder="LASU/STF/0000" />
                <SelectField register={register} errors={errors} label="Driver Class" name="driverClass" required options={['Private', 'Commercial']} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <SelectField register={register} errors={errors} label="Gender" name="gender" options={['Male', 'Female']} />
                <DateField register={register} errors={errors} label="Date of Birth" name="dateOfBirth" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <InputField register={register} errors={errors} label="Phone Number" name="phoneNumber" required placeholder="08012345678" />
                <InputField register={register} errors={errors} label="LASU Email" name="email" placeholder="name@lasu.edu.ng" type="email" />
              </div>

              <div className="flex flex-col space-y-1.5 w-full">
                <label className="text-[13px] font-bold text-gray-900">Residential Address</label>
                <textarea 
                  placeholder="Full home address" 
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors min-h-[100px] resize-y"
                  {...register('address')}
                ></textarea>
              </div>
            </div>

            {/* Section 2 */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-[13px] font-bold text-[#006650] tracking-wide uppercase border-b border-gray-100 pb-3 mb-5">
                2 — Driving Licence Details
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <InputField register={register} errors={errors} label="Licence Number" name="licenceNumber" required helpText="As shown on physical licence" placeholder="LAG-2021-00123" />
                <SelectField register={register} errors={errors} label="Licence Class" name="licenceClass" options={['Class A', 'Class B', 'Class C', 'Class D', 'Class E', 'Class J']} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <DateField register={register} errors={errors} label="Date of Issue" name="dateOfIssue" />
                <DateField register={register} errors={errors} label="Date of Expiry" name="dateOfExpiry" helpText="Alert sent 90 days before expiry" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <DataListField register={register} errors={errors} label="Issuing State" name="issuingState" listId="nigerian-states" options={NIGERIAN_STATES} placeholder="Type or select state" />
                <InputField register={register} errors={errors} label="Years of Experience" name="yearsOfExperience" placeholder="e.g. 5" type="number" />
              </div>
            </div>

            {/* Section 3 */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-[13px] font-bold text-[#006650] tracking-wide uppercase border-b border-gray-100 pb-3 mb-5">
                3 — Fleet Assignment
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <SelectField register={register} errors={errors} label="Assign to Vehicle" name="assignedVehicle" required={watchDriverClass === 'Commercial'} helpText="Active vehicles only" options={['KJA-204-AA (Toyota Hiace)', 'KJA-881-BB (Ford Ranger)', 'KJA-556-CC (Toyota Camry)']} />
                <SelectField register={register} errors={errors} label="Driver Status" name="driverStatus" options={['Active', 'Inactive', 'Suspended']} />
              </div>

              <div className="flex flex-col space-y-1.5 w-full">
                <label className="text-[13px] font-bold text-gray-900">Additional Notes</label>
                <textarea 
                  placeholder="Any relevant information about this driver..." 
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors min-h-[100px] resize-y"
                  {...register('notes')}
                ></textarea>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-4">
              <button
                type="submit"
                disabled={!isValid}
                className={`px-6 py-2.5 rounded-lg font-bold text-white transition-colors ${
                  isValid ? 'bg-[#7aa696] hover:bg-[#689484]' : 'bg-[#7aa696]/60 cursor-not-allowed'
                }`}
              >
                Save Driver to Registry
              </button>
              <button
                type="button"
                className="px-6 py-2.5 rounded-lg font-bold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Live Preview */}
        <div className="w-full lg:w-80 flex-shrink-0">
          <div className="bg-[#004d3d] rounded-2xl p-6 text-white sticky top-24 shadow-lg">
            <h3 className="text-[11px] font-bold tracking-widest text-white/80 uppercase mb-12">
              Live Preview
            </h3>
            
            <div className="flex flex-col items-center mb-10">
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-xl font-bold mb-4 shadow-inner">
                {getInitials(namePreview)}
              </div>
              <div className="text-xl font-bold tracking-wide mb-1 text-center w-full truncate px-2">
                {namePreview || "Full Name"}
              </div>
              <div className="text-[12px] font-medium text-white/70 tracking-wider">
                {idPreview || "Employee ID"}
              </div>
            </div>

            <div className="space-y-4 text-sm border-t border-white/10 pt-6">
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/70">Phone</span>
                <span className="font-semibold text-right">{phonePreview || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/70">Licence</span>
                <span className="font-semibold text-right">{licencePreview || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/70">Class</span>
                <span className="font-semibold text-right">{classPreview || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/70">Expiry</span>
                <span className="font-semibold text-right">{expiryPreview || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/70">Vehicle</span>
                <span className="font-bold text-white text-right truncate max-w-[140px]">
                  {vehiclePreview ? vehiclePreview.split(' ')[0] : "Unassigned"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Status</span>
                <span className="font-bold text-white text-right">{statusPreview || "Active"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}