"use client"

import { useState } from "react"
import { AdminSidebar } from "./admin-sidebar"
import { AdminTopNav } from "./admin-top-navbar"
import { UserRole } from "../../types/user"

interface AdminLayoutProps {
  children: React.ReactNode
  role: UserRole
}

export function AdminLayout({ children, role }: AdminLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#07080c] font-sans text-jasmine selection:bg-pomegranate/30">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-[12%] -top-[12%] h-[42%] w-[42%] rounded-full bg-night/30 blur-[120px]" />
        <div className="absolute -right-[10%] top-[18%] h-[36%] w-[36%] rounded-full bg-tile/15 blur-[110px]" />
      </div>

      <AdminSidebar 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
      />
      
      <main className="md:ml-64 min-h-screen relative z-10 flex flex-col">
        <AdminTopNav 
          onMenuAction={() => setIsSidebarOpen(true)} 
        />
        <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
