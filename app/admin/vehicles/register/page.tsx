"use client";

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from "@/components/ui/input";
import { Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';

const registerSchema = z.object({
  make: z.string().min(1, 'Required'),
  model: z.string().min(1, 'Required'),
  plateNumber: z.string().min(1, 'Required'),
  year: z.string().min(4, 'Required'),
  colour: z.string().optional(),
  vehicleType: z.string().min(1, 'Required'),
  vehicleClass: z.enum(['Private', 'Commercial'], { error: 'Required' }),
  
  chassisNumber: z.string().optional(),
  engineNumber: z.string().optional(),
  fuelType: z.string().optional(),
  bodyType: z.string().optional(),
  seatingCapacity: z.string().optional(),
  currentMileage: z.string().optional(),
  
  department: z.string().min(1, 'Required'),
  status: z.string().optional(),
  dateOfPurchase: z.string().optional(),
  insuranceExpiry: z.string().optional(),
  roadworthinessExpiry: z.string().optional(),
  hackneyPermit: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof registerSchema>;

const InputField = ({ label, name, required = false, placeholder, type = "text", helpText , register, errors, disabled = false}: any) => (
  <div className="flex flex-col space-y-1.5 w-full">
    <label className={`text-[13px] font-bold ${disabled ? 'text-gray-400' : 'text-gray-900'}`}>
      {label}{required && <span className="text-destructive ml-0.5">*</span>}
    </label>
    {helpText && <p className={`text-[11px] mb-0.5 ${disabled ? 'text-gray-300' : 'text-gray-500'}`}>{helpText}</p>}
    <Input
      type={type}
      placeholder={placeholder}
      disabled={disabled}
      className={`w-full px-3 py-2.5 rounded-lg border text-sm placeholder:text-gray-400 ${
        errors[name as keyof FormValues] ? 'border-destructive' : 'border-gray-200'
      } ${disabled ? 'bg-gray-100 opacity-60 cursor-not-allowed' : 'bg-white'} focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors`}
      {...register(name as keyof FormValues)}
    />
    {errors[name as keyof FormValues] && (
      <p className="text-destructive text-[10px] mt-0.5">{errors[name as keyof FormValues]?.message}</p>
    )}
  </div>
);

const SelectField = ({ label, name, required = false, options , register, errors}: any) => (
  <div className="flex flex-col space-y-1.5 w-full">
    <label className="text-[13px] font-bold text-gray-900">
      {label}{required && <span className="text-destructive ml-0.5">*</span>}
    </label>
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
        className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none"
        {...register(name as keyof FormValues)}
      />
      <Calendar size={16} className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
    </div>
  </div>
);

export default function RegisterVehicle() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<FormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: {
      status: 'Active',
      vehicleClass: 'Private'
    }
  });

  const onSubmit = (data: FormValues) => {
    const newVehicle = {
      id: 'VH' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
      make: data.make,
      model: data.model,
      plateNumber: data.plateNumber,
      year: data.year,
      type: data.vehicleType,
      class: data.vehicleClass,
      mileage: data.vehicleClass === 'Private' ? 'N/A' : (data.currentMileage ? data.currentMileage + ' km' : '0 km'),
      insurance: data.insuranceExpiry || 'N/A',
      status: data.status?.toUpperCase() || 'ACTIVE',
      // Store raw data for editing
      colour: data.colour,
      chassisNumber: data.chassisNumber,
      engineNumber: data.engineNumber,
      fuelType: data.fuelType,
      bodyType: data.bodyType,
      seatingCapacity: data.seatingCapacity,
      department: data.department,
      dateOfPurchase: data.dateOfPurchase,
      roadworthinessExpiry: data.roadworthinessExpiry,
      hackneyPermit: data.hackneyPermit,
      notes: data.notes
    };

    const stored = localStorage.getItem('vms_vehicles');
    const existing = stored ? JSON.parse(stored) : [];
    const updated = [newVehicle, ...existing];
    localStorage.setItem('vms_vehicles', JSON.stringify(updated));
    
    router.push('/admin/vehicles');
  };

  const platePreview = watch('plateNumber');
  const typePreview = watch('vehicleType');
  const colourPreview = watch('colour');
  const fuelPreview = watch('fuelType');
  const seatsPreview = watch('seatingCapacity');
  const deptPreview = watch('department');
  const statusPreview = watch('status');
  const watchVehicleClass = watch('vehicleClass');

  return (
    <div className="flex-1 p-4 md:p-8 overflow-auto font-poppins">
      <div className="mb-8">
        <h1 className="text-[28px] font-bold text-gray-900 mb-1">Register New Vehicle</h1>
        <p className="text-gray-500 text-sm">Add a vehicle to the LASU fleet — starred fields required</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Column: Form */}
        <div className="flex-1 space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            {/* Section 1 */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-[13px] font-bold text-[#006650] tracking-wide uppercase border-b border-gray-100 pb-3 mb-5">
                1 — Vehicle Identity
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <InputField register={register} errors={errors} label="Make (Manufacturer)" name="make" required placeholder="e.g. Toyota" />
                <InputField register={register} errors={errors} label="Model" name="model" required placeholder="e.g. Hiace Bus" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <InputField register={register} errors={errors} label="Plate Number" name="plateNumber" required helpText="Nigerian plate format" placeholder="e.g. KJA-204-AA" />
                <InputField register={register} errors={errors} label="Year of Manufacture" name="year" required placeholder="e.g. 2021" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <SelectField register={register} errors={errors} label="Vehicle Class" name="vehicleClass" required options={['Private', 'Commercial']} />
                <SelectField register={register} errors={errors} label="Vehicle Type" name="vehicleType" required options={['Bus', 'Truck', 'SUV', 'Saloon', 'Pickup']} />
                <InputField register={register} errors={errors} label="Colour" name="colour" placeholder="e.g. White" />
              </div>
            </div>

            {/* Section 2 */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-[13px] font-bold text-[#006650] tracking-wide uppercase border-b border-gray-100 pb-3 mb-5">
                2 — Technical Specifications
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <InputField register={register} errors={errors} label="Chassis Number (VIN)" name="chassisNumber" helpText="Found on dashboard or door frame" placeholder="17-character VIN" />
                <InputField register={register} errors={errors} label="Engine Number" name="engineNumber" placeholder="e.g. 2TR-FE12345" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <SelectField register={register} errors={errors} label="Fuel Type" name="fuelType" options={['Petrol', 'Diesel', 'Electric', 'Hybrid']} />
                <SelectField register={register} errors={errors} label="Body Type" name="bodyType" options={['Sedan', 'Hatchback', 'SUV', 'Minivan', 'Pickup']} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <InputField register={register} errors={errors} label="Seating Capacity" name="seatingCapacity" placeholder="e.g. 14" type="number" />
                <InputField register={register} errors={errors} label="Current Mileage (km)" name="currentMileage" disabled={watchVehicleClass === 'Private'} helpText={watchVehicleClass === 'Private' ? "Not required for private class" : ""} placeholder="e.g. 45200" type="number" />
              </div>
            </div>

            {/* Section 3 */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-[13px] font-bold text-[#006650] tracking-wide uppercase border-b border-gray-100 pb-3 mb-5">
                3 — Administrative & Compliance
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <SelectField register={register} errors={errors} label="Assigned Department" name="department" required options={['Registry', 'Works & Maintenance', 'Vice-Chancellor', 'Security', 'Bursary']} />
                <SelectField register={register} errors={errors} label="Vehicle Status" name="status" options={['Active', 'Under Maintenance', 'Decommissioned']} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <DateField register={register} errors={errors} label="Date of Purchase" name="dateOfPurchase" />
                <DateField register={register} errors={errors} label="Insurance Expiry Date" name="insuranceExpiry" helpText="Alert 30 days before expiry" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <DateField register={register} errors={errors} label="Roadworthiness Expiry" name="roadworthinessExpiry" />
                <InputField register={register} errors={errors} label="Hackney Permit No." name="hackneyPermit" placeholder="LG/HP/2024/001" />
              </div>

              <div className="flex flex-col space-y-1.5 w-full">
                <label className="text-[13px] font-bold text-gray-900">Additional Notes</label>
                <textarea 
                  placeholder="Special conditions, known issues, etc." 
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
                Save to Registry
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
              <div className="text-5xl mb-6">🚗</div>
              <div className="text-2xl font-black tracking-[0.2em] mb-2 border-b-2 border-white/20 pb-2 min-h-[40px] text-center w-full">
                {platePreview || "— — —"}
              </div>
              <div className="text-[11px] font-bold tracking-widest uppercase text-white/80">
                Plate No.
              </div>
            </div>

            <div className="space-y-4 text-sm border-t border-white/10 pt-6 mb-8">
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/70">Class</span>
                <span className="font-semibold text-right">{watchVehicleClass || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/70">Type</span>
                <span className="font-semibold text-right">{typePreview || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/70">Colour</span>
                <span className="font-semibold text-right">{colourPreview || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/70">Fuel</span>
                <span className="font-semibold text-right">{fuelPreview || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/70">Seats</span>
                <span className="font-semibold text-right">{seatsPreview || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/70">Department</span>
                <span className="font-semibold text-right truncate max-w-[120px]">{deptPreview || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-3">
                <span className="text-white/70">Status</span>
                <span className="font-bold text-white text-right">{statusPreview || "Active"}</span>
              </div>
            </div>

            <div className="text-center">
              <p className="text-xs text-white/50">
                {isValid ? "Ready to save" : "Fill required fields to enable save"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}