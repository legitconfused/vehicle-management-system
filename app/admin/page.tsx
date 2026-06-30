import React from 'react';
import Link from 'next/link';
import { 
  Plus, 
  TriangleAlert, 
  CircleUser
} from 'lucide-react';
import { AlertsCard } from '@/components/alerts-card';

export default function AdminDashboard() {
  return (
    <div className="flex-1 p-4 md:p-8 overflow-auto">
      <div className="mb-8">
        <h1 className="text-[28px] font-bold text-gray-900 mb-1">Administrator Dashboard</h1>
        <p className="text-gray-500 text-sm">Fleet overview — Lagos State University</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {/* Card 1 */}
        <div className="bg-white rounded-2xl border border-primary/20 border-t-[5px] border-t-primary p-6 shadow-sm flex flex-col justify-between">
          <h3 className="text-gray-500 text-xs font-bold tracking-wider mb-4">TOTAL VEHICLES</h3>
          <div>
            <div className="text-[32px] font-black text-gray-900 leading-none mb-2">4</div>
            <p className="text-gray-500 text-xs">In fleet</p>
          </div>
        </div>
        {/* Card 2 */}
        <div className="bg-white rounded-2xl border border-[#eab308]/20 border-t-[5px] border-t-[#eab308] p-6 shadow-sm flex flex-col justify-between">
          <h3 className="text-gray-500 text-xs font-bold tracking-wider mb-4">ACTIVE VEHICLES</h3>
          <div>
            <div className="text-[32px] font-black text-gray-900 leading-none mb-2">3</div>
            <p className="text-gray-500 text-xs">Operational</p>
          </div>
        </div>
        {/* Card 3 */}
        <div className="bg-white rounded-2xl border border-orange-400/20 border-t-[5px] border-t-orange-400 p-6 shadow-sm flex flex-col justify-between">
          <h3 className="text-gray-500 text-xs font-bold tracking-wider mb-4 leading-tight">UNDER<br/>MAINTENANCE</h3>
          <div>
            <div className="text-[32px] font-black text-gray-900 leading-none mb-2">1</div>
            <p className="text-gray-500 text-xs">In service</p>
          </div>
        </div>
        {/* Card 4 */}
        <div className="bg-white rounded-2xl border border-[#0ea5e9]/20 border-t-[5px] border-t-[#0ea5e9] p-6 shadow-sm flex flex-col justify-between">
          <h3 className="text-gray-500 text-xs font-bold tracking-wider mb-4 leading-tight">REGISTERED<br/>DRIVERS</h3>
          <div>
            <div className="text-[32px] font-black text-gray-900 leading-none mb-2">3</div>
            <p className="text-gray-500 text-xs">2 active</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fleet Status Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-[17px] font-bold text-gray-900">Fleet Status Overview</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-primary text-white text-[11px] uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold whitespace-nowrap">ID</th>
                  <th className="px-6 py-4 font-semibold whitespace-nowrap">VEHICLE</th>
                  <th className="px-6 py-4 font-semibold whitespace-nowrap">PLATE</th>
                  <th className="px-6 py-4 font-semibold whitespace-nowrap">DEPARTMENT</th>
                  <th className="px-6 py-4 font-semibold whitespace-nowrap">STATUS</th>
                </tr>
              </thead>
              <tbody className="text-[13px] text-gray-700 divide-y divide-gray-100">
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-5 text-gray-400 font-medium">VH001</td>
                  <td className="px-6 py-5 font-bold text-gray-900 leading-tight">Toyota<br/>Hiace Bus</td>
                  <td className="px-6 py-5 text-primary font-semibold tracking-wider leading-tight">KJA-<br/>204-<br/>AA</td>
                  <td className="px-6 py-5 text-gray-500">Registry</td>
                  <td className="px-6 py-5">
                    <span className="bg-[#e6f4f1] text-primary text-[10px] font-bold px-2.5 py-1 rounded tracking-wide">ACTIVE</span>
                  </td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-5 text-gray-400 font-medium">VH002</td>
                  <td className="px-6 py-5 font-bold text-gray-900 leading-tight">Ford<br/>Ranger<br/>Pickup</td>
                  <td className="px-6 py-5 text-primary font-semibold tracking-wider leading-tight">KJA-<br/>881-<br/>BB</td>
                  <td className="px-6 py-5 text-gray-500 leading-tight">Works &<br/>Maintenance</td>
                  <td className="px-6 py-5">
                    <span className="bg-[#e6f4f1] text-primary text-[10px] font-bold px-2.5 py-1 rounded tracking-wide">ACTIVE</span>
                  </td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-5 text-gray-400 font-medium">VH003</td>
                  <td className="px-6 py-5 font-bold text-gray-900 leading-tight">Toyota<br/>Camry<br/>Saloon</td>
                  <td className="px-6 py-5 text-primary font-semibold tracking-wider leading-tight">KJA-<br/>556-<br/>CC</td>
                  <td className="px-6 py-5 text-gray-500 leading-tight">Vice-<br/>Chancellor</td>
                  <td className="px-6 py-5">
                    <span className="bg-[#fff4e6] text-[#cc7a00] text-[10px] font-bold px-2.5 py-1 rounded tracking-wide">MAINTENANCE</span>
                  </td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors border-b-0">
                  <td className="px-6 py-5 text-gray-400 font-medium">VH004</td>
                  <td className="px-6 py-5 font-bold text-gray-900 leading-tight">Mitsubishi<br/>Pajero</td>
                  <td className="px-6 py-5 text-primary font-semibold tracking-wider leading-tight">KJA-<br/>221-<br/>DD</td>
                  <td className="px-6 py-5 text-gray-500">Bursary</td>
                  <td className="px-6 py-5">
                    <span className="bg-[#e6f4f1] text-primary text-[10px] font-bold px-2.5 py-1 rounded tracking-wide">ACTIVE</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side Cards */}
        <div className="space-y-6">
          {/* Alerts Card */}
          <AlertsCard />

          {/* Quick Actions Card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-base font-bold text-gray-900 mb-5">Quick Actions</h2>
            <div className="space-y-3.5">
              <Link href="/admin/vehicles/register" className="w-full bg-primary text-white text-sm font-bold py-3 rounded-xl flex items-center justify-center space-x-2 hover:bg-primary/90 transition-colors">
                <Plus size={18} strokeWidth={2.5} />
                <span>Register Vehicle</span>
              </Link>
              <Link href="/admin/drivers/register" className="w-full bg-[#f0f9f6] text-primary border border-primary/20 text-sm font-bold py-3 rounded-xl flex items-center justify-center space-x-2 hover:bg-[#e6f4f1] transition-colors">
                <Plus size={18} strokeWidth={2.5} />
                <span>Register Driver</span>
              </Link>
              <Link href="/admin/drivers" className="w-full bg-white text-gray-700 border border-gray-300 text-sm font-bold py-3 rounded-xl flex items-center justify-center space-x-2 hover:bg-gray-50 transition-colors">
                <CircleUser size={18} strokeWidth={2.5} />
                <span>View All Drivers</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}