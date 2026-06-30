"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Hexagon,
  Plus, 
  CircleDot, 
  Wrench,
  TriangleAlert,
  ClipboardList,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" className="border-none font-poppins" style={{ "--sidebar": "var(--primary)", "--sidebar-foreground": "white", "--sidebar-border": "transparent", "--sidebar-accent": "rgba(255,255,255,0.1)", "--sidebar-accent-foreground": "white" } as React.CSSProperties}>
      <SidebarHeader className="p-6 pt-8 pb-4">
        <div className="bg-white text-primary font-black text-2xl px-3 py-1.5 rounded-lg inline-block mb-4 shadow-sm w-fit">
          VMS
        </div>
        <h2 className="font-bold text-lg leading-tight text-white">LASU Fleet<br />Management</h2>
        <p className="text-white/60 text-[10px] font-semibold mt-1 tracking-widest uppercase">Administrator</p>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1 px-2">
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild
                  isActive={pathname === '/admin'}
                  className={`py-6 px-4 rounded-xl font-semibold hover:bg-white/10 hover:text-white transition-colors ${pathname === '/admin' ? 'bg-white/10 text-white' : 'text-white/80'}`}
                >
                  <Link href="/admin" className="flex items-center space-x-3 text-sm">
                    <LayoutDashboard size={18} />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <div className="pt-2">
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild
                    isActive={pathname === '/admin/vehicles'}
                    className={`py-5 px-4 rounded-xl font-semibold hover:bg-white/10 hover:text-white transition-colors ${pathname === '/admin/vehicles' ? 'bg-white/10 text-white' : 'text-white/80'}`}
                  >
                    <Link href="/admin/vehicles" className="flex items-center space-x-3 text-sm">
                      <Hexagon size={18} />
                      <span>Vehicles</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild
                    isActive={pathname === '/admin/vehicles/register'}
                    className={`py-5 px-4 rounded-xl font-semibold hover:bg-white/10 hover:text-white transition-colors ${pathname === '/admin/vehicles/register' ? 'bg-white/10 text-white' : 'text-white/80'}`}
                  >
                    <Link href="/admin/vehicles/register" className="flex items-center space-x-3 text-sm">
                      <Plus size={18} />
                      <span>Register Vehicle</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </div>

              <div className="pt-2">
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild
                    isActive={pathname === '/admin/drivers'}
                    className={`py-5 px-4 rounded-xl font-semibold hover:bg-white/10 hover:text-white transition-colors ${pathname === '/admin/drivers' ? 'bg-white/10 text-white' : 'text-white/80'}`}
                  >
                    <Link href="/admin/drivers" className="flex items-center space-x-3 text-sm">
                      <CircleDot size={18} />
                      <span>Drivers</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild
                    isActive={pathname === '/admin/requests'}
                    className={`py-5 px-4 rounded-xl font-semibold hover:bg-white/10 hover:text-white transition-colors ${pathname === '/admin/requests' ? 'bg-white/10 text-white' : 'text-white/80'}`}
                  >
                    <Link href="/admin/requests" className="flex items-center space-x-3 text-sm">
                      <ClipboardList size={18} />
                      <span>Requests</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild
                    isActive={pathname === '/admin/reports'}
                    className={`py-5 px-4 rounded-xl font-semibold hover:bg-white/10 hover:text-white transition-colors ${pathname === '/admin/reports' ? 'bg-white/10 text-white' : 'text-white/80'}`}
                  >
                    <Link href="/admin/reports" className="flex items-center space-x-3 text-sm">
                      <TriangleAlert size={18} />
                      <span>Reports</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild
                    isActive={pathname === '/admin/maintenance'}
                    className={`py-5 px-4 rounded-xl font-semibold hover:bg-white/10 hover:text-white transition-colors ${pathname === '/admin/maintenance' ? 'bg-white/10 text-white' : 'text-white/80'}`}
                  >
                    <Link href="/admin/maintenance" className="flex items-center space-x-3 text-sm">
                      <Wrench size={18} />
                      <span>Maintenance</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>


              </div>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
