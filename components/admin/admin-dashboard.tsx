"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, Building, Settings, BarChart3, Plus, RefreshCw } from "lucide-react"
import { ClientsTable } from "./clients-table"
import { ClientModal } from "./client-modal"
import { SystemStats } from "./system-stats"
import { useToast } from "@/hooks/use-toast"

interface Client {
  id: string
  name: string
  email: string
  company: string
  role: string
  permissions: string[]
  status: "active" | "inactive" | "suspended"
  created_at: string
  last_login?: string
  subscription_plan: "basic" | "pro" | "enterprise"
  usage_stats: {
    leads: number
    whatsapp_messages: number
    prompts: number
    emails: number
  }
}

export function AdminDashboard() {
  const [clients, setClients] = useState<Client[]>([])
  const [filteredClients, setFilteredClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const { toast } = useToast()

  // Dados de demonstração
  const demoClients: Client[] = [
    {
      id: "client-1",
      name: "João Silva",
      email: "cliente1@empresa.com",
      company: "Empresa ABC",
      role: "client",
      permissions: ["leads", "whatsapp", "reports"],
      status: "active",
      created_at: "2024-01-15T10:00:00Z",
      last_login: "2024-01-20T14:30:00Z",
      subscription_plan: "pro",
      usage_stats: {
        leads: 150,
        whatsapp_messages: 2500,
        prompts: 45,
        emails: 320,
      },
    },
    {
      id: "client-2",
      name: "Maria Santos",
      email: "cliente2@loja.com",
      company: "Loja XYZ",
      role: "client",
      permissions: ["leads", "prompts", "emails"],
      status: "active",
      created_at: "2024-01-10T09:15:00Z",
      last_login: "2024-01-19T16:45:00Z",
      subscription_plan: "basic",
      usage_stats: {
        leads: 89,
        whatsapp_messages: 1200,
        prompts: 23,
        emails: 180,
      },
    },
    {
      id: "client-3",
      name: "Pedro Costa",
      email: "pedro@startup.com",
      company: "Startup Tech",
      role: "client",
      permissions: ["leads", "whatsapp", "prompts", "reports", "emails"],
      status: "inactive",
      created_at: "2024-01-05T11:20:00Z",
      last_login: "2024-01-18T10:15:00Z",
      subscription_plan: "enterprise",
      usage_stats: {
        leads: 300,
        whatsapp_messages: 5000,
        prompts: 120,
        emails: 850,
      },
    },
  ]

  const loadClients = () => {
    setLoading(true)
    // Simular carregamento
    setTimeout(() => {
      setClients(demoClients)
      setFilteredClients(demoClients)
      setLoading(false)
    }, 1000)
  }

  useEffect(() => {
    loadClients()
  }, [])

  useEffect(() => {
    let filtered = clients

    if (searchTerm) {
      filtered = filtered.filter(
        (client) =>
          client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client.company.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((client) => client.status === statusFilter)
    }

    setFilteredClients(filtered)
  }, [clients, searchTerm, statusFilter])

  const stats = {
    totalClients: clients.length,
    activeClients: clients.filter((c) => c.status === "active").length,
    inactiveClients: clients.filter((c) => c.status === "inactive").length,
    suspendedClients: clients.filter((c) => c.status === "suspended").length,
    totalLeads: clients.reduce((sum, c) => sum + c.usage_stats.leads, 0),
    totalMessages: clients.reduce((sum, c) => sum + c.usage_stats.whatsapp_messages, 0),
  }

  const handleEdit = (client: Client) => {
    setEditingClient(client)
    setIsModalOpen(true)
  }

  const handleDelete = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId)
    if (!client) return

    if (!confirm(`Tem certeza que deseja excluir o cliente "${client.name}"?`)) return

    const updatedClients = clients.filter((c) => c.id !== clientId)
    setClients(updatedClients)

    toast({
      title: "Cliente excluído",
      description: `Cliente "${client.name}" foi excluído com sucesso`,
    })
  }

  const handleStatusChange = (clientId: string, newStatus: "active" | "inactive" | "suspended") => {
    const updatedClients = clients.map((client) => (client.id === clientId ? { ...client, status: newStatus } : client))
    setClients(updatedClients)

    const client = clients.find((c) => c.id === clientId)
    toast({
      title: "Status atualizado",
      description: `Status do cliente "${client?.name}" alterado para ${newStatus}`,
    })
  }

  const handleSaveClient = (clientData: Omit<Client, "id" | "created_at">) => {
    if (editingClient) {
      // Editar cliente existente
      const updatedClients = clients.map((client) =>
        client.id === editingClient.id
          ? { ...clientData, id: editingClient.id, created_at: editingClient.created_at }
          : client,
      )
      setClients(updatedClients)
      toast({
        title: "Cliente atualizado",
        description: `Cliente "${clientData.name}" foi atualizado com sucesso`,
      })
    } else {
      // Criar novo cliente
      const newClient: Client = {
        ...clientData,
        id: `client-${Date.now()}`,
        created_at: new Date().toISOString(),
      }
      setClients([...clients, newClient])
      toast({
        title: "Cliente criado",
        description: `Cliente "${clientData.name}" foi criado com sucesso`,
      })
    }

    setIsModalOpen(false)
    setEditingClient(null)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingClient(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Painel Administrativo</h2>
          <p className="text-muted-foreground">Gerencie clientes e monitore o sistema</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={loadClients} disabled={loading} variant="outline">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Cliente
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Clientes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClients}</div>
            <p className="text-xs text-muted-foreground">clientes cadastrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clientes Ativos</CardTitle>
            <Building className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.activeClients}</div>
            <p className="text-xs text-muted-foreground">usando o sistema</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Leads</CardTitle>
            <BarChart3 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalLeads}</div>
            <p className="text-xs text-muted-foreground">leads gerenciados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mensagens Enviadas</CardTitle>
            <Settings className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.totalMessages}</div>
            <p className="text-xs text-muted-foreground">mensagens WhatsApp</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="clients" className="space-y-4">
        <TabsList>
          <TabsTrigger value="clients">Gerenciar Clientes</TabsTrigger>
          <TabsTrigger value="stats">Estatísticas do Sistema</TabsTrigger>
          <TabsTrigger value="settings">Configurações Globais</TabsTrigger>
        </TabsList>

        <TabsContent value="clients" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Filtros</CardTitle>
              <CardDescription>Encontre rapidamente os clientes que você precisa</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Buscar</label>
                  <Input
                    placeholder="Nome, email ou empresa..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="all">Todos os status</option>
                    <option value="active">Ativo</option>
                    <option value="inactive">Inativo</option>
                    <option value="suspended">Suspenso</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={() => {
                      setSearchTerm("")
                      setStatusFilter("all")
                    }}
                    variant="outline"
                    className="w-full"
                  >
                    Limpar Filtros
                  </Button>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm text-muted-foreground">
                  Mostrando {filteredClients.length} de {clients.length} clientes
                </p>
              </div>
            </CardContent>
          </Card>

          <ClientsTable
            clients={filteredClients}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="stats">
          <SystemStats clients={clients} />
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Configurações Globais do Sistema</CardTitle>
              <CardDescription>Configure parâmetros gerais da plataforma</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nome da Plataforma</label>
                    <Input defaultValue="BillZap SaaS" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email de Suporte</label>
                    <Input defaultValue="suporte@billzap.com" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Limite de Leads por Cliente (Básico)</label>
                    <Input type="number" defaultValue="100" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Limite de Mensagens por Cliente (Básico)</label>
                    <Input type="number" defaultValue="1000" />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button>Salvar Configurações</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ClientModal
        open={isModalOpen}
        onOpenChange={handleCloseModal}
        onSave={handleSaveClient}
        editingClient={editingClient}
      />
    </div>
  )
}
