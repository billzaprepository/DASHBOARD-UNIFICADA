"use client"

import { useState } from "react"
import { SidebarProvider } from "@/components/ui/sidebar"
import { ClientSidebar } from "./client-sidebar"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { DashboardContent } from "@/components/dashboard-content"

interface User {
  id: string
  name: string
  email: string
  role: string
  company: string
  permissions: string[]
}

interface ClientDashboardProps {
  user: User
}

export function ClientDashboard({ user }: ClientDashboardProps) {
  const [activeModule, setActiveModule] = useState(() => {
    // Definir módulo inicial baseado nas permissões
    if (user.permissions.includes("leads")) return "leads"
    if (user.permissions.includes("whatsapp")) return "whatsapp"
    if (user.permissions.includes("prompts")) return "prompts"
    if (user.permissions.includes("reports")) return "reports"
    if (user.permissions.includes("emails")) return "emails"
    return "leads" // fallback
  })

  const getModuleTitle = (module: string) => {
    const titles: Record<string, string> = {
      leads: "Dashboard de Leads",
      whatsapp: "Dashboard WhatsApp",
      prompts: "Gestão de Prompts IA",
      reports: "Relatórios de Disparos",
      emails: "Dashboard de Emails",
      config: "Configurações",
    }
    return titles[module] || "Dashboard"
  }

  return (
    <SidebarProvider>
      <ClientSidebar user={user} activeModule={activeModule} setActiveModule={setActiveModule} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold">{getModuleTitle(activeModule)}</h1>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{user.company}</span>
              <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                {user.name.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">
          <DashboardContent activeModule={activeModule} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
