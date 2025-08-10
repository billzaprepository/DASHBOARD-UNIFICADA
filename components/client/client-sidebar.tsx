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
import { Button } from "@/components/ui/button"
import { Users, MessageSquare, Brain, BarChart3, Mail, Settings, LogOut } from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  role: string
  company: string
  permissions: string[]
}

interface ClientSidebarProps {
  user: User
  activeModule: string
  setActiveModule: (module: string) => void
}

const allMenuItems = [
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

export function ClientSidebar({ user, activeModule, setActiveModule }: ClientSidebarProps) {
  // Filtrar itens do menu baseado nas permissões do usuário
  const menuItems = allMenuItems.filter((item) => user.permissions.includes(item.id))

  const handleLogout = () => {
    localStorage.removeItem("billzap-user")
    window.location.reload()
  }

  return (
    <Sidebar>
      <SidebarHeader className="border-b">
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold">BillZap</span>
            <span className="text-xs text-muted-foreground">{user.company}</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Módulos Disponíveis</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton isActive={activeModule === item.id} onClick={() => setActiveModule(item.id)}>
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {menuItems.length === 0 && (
          <SidebarGroup>
            <SidebarGroupContent>
              <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                Nenhum módulo disponível.
                <br />
                Entre em contato com o administrador.
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t">
        <div className="px-2 py-2 space-y-2">
          <div className="text-xs text-muted-foreground">
            <div className="font-medium">{user.name}</div>
            <div>{user.email}</div>
          </div>
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Sair
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
