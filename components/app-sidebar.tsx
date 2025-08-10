"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar"
import { Users, MessageSquare, Brain, BarChart3, Mail, Settings } from "lucide-react"

interface AppSidebarProps {
  activeModule: string
  setActiveModule: (module: string) => void
}

const menuItems = [
  {
    id: "leads",
    title: "Dashboard de Leads",
    icon: Users,
  },
  {
    id: "whatsapp",
    title: "Dashboard WhatsApp",
    icon: MessageSquare,
  },
  {
    id: "prompts",
    title: "Gestão de Prompts IA",
    icon: Brain,
  },
  {
    id: "reports",
    title: "Relatórios de Disparos",
    icon: BarChart3,
  },
  {
    id: "emails",
    title: "Dashboard de Emails",
    icon: Mail,
  },
  {
    id: "config",
    title: "Configurações",
    icon: Settings,
  },
]

export function AppSidebar({ activeModule, setActiveModule }: AppSidebarProps) {
  return (
    <Sidebar>
      <SidebarHeader className="border-b">
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold">BillZap</span>
            <span className="text-xs text-muted-foreground">Dashboard Unificado</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {menuItems.map((section) => (
          <SidebarGroup key={section.id}>
            <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive={activeModule === section.id} onClick={() => setActiveModule(section.id)}>
                    <section.icon className="h-4 w-4" />
                    <span>{section.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t">
        <div className="px-2 py-2">
          <div className="text-xs text-muted-foreground">
            Última atualização: {new Date().toLocaleTimeString("pt-BR")}
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
