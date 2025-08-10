"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, Target, Phone, Mail, Calendar, RefreshCw, Plus } from "lucide-react"
import { LeadsTable } from "./leads-table"
import { LeadsModal } from "./leads-modal"
import { AgendamentosView } from "./agendamentos-view"
import { AnalyticsView } from "./analytics-view"
import { useToast } from "@/hooks/use-toast"

interface Lead {
  id: number
  nomewpp: string
  telefone: string
  email?: string
  origem_lead?: string
  status_atendimento: string
  etapa_funil?: string
  pontuacao_lead?: number
  data_agendamento?: string
  created_at: string
}

const API_URL = "https://n8n.billzap.com.br/webhook/consulta-tabelas-agente-v8"

export function LeadsDashboard() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [originFilter, setOriginFilter] = useState("all")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const { toast } = useToast()

  const fetchLeads = async () => {
    setLoading(true)
    try {
      console.log("🔄 Iniciando busca de leads...")

      const response = await fetch(API_URL)
      console.log(`📥 Response status: ${response.status}`)
      console.log(`📥 Response headers:`, Object.fromEntries(response.headers.entries()))

      if (!response.ok) {
        throw new Error(`Erro HTTP ${response.status}: ${response.statusText}`)
      }

      // Verificar se há conteúdo na resposta
      const responseText = await response.text()
      console.log("📄 Response text length:", responseText.length)
      console.log("📄 Response text preview:", responseText.substring(0, 200))

      let data
      if (!responseText || responseText.trim() === "") {
        console.log("⚠️ Resposta vazia, usando array vazio")
        data = []
      } else {
        try {
          data = JSON.parse(responseText)
          console.log(
            "✅ JSON parsed successfully, type:",
            typeof data,
            "length:",
            Array.isArray(data) ? data.length : "not array",
          )
        } catch (parseError) {
          console.error("❌ Erro ao fazer parse do JSON:", parseError)
          console.error("📄 Conteúdo que causou erro:", responseText)
          throw new Error(`Resposta inválida do servidor: ${parseError.message}`)
        }
      }

      const processedLeads = Array.isArray(data)
        ? data.map((lead) => ({
            ...lead,
            id: Number(lead.id),
            telefone: lead.telefone?.replace(/@s\.whatsapp\.net$/, "") || "",
          }))
        : []

      console.log(`✅ Leads processados: ${processedLeads.length}`)

      setLeads(processedLeads)
      setFilteredLeads(processedLeads)

      toast({
        title: "Dados atualizados",
        description: `${processedLeads.length} leads carregados com sucesso`,
      })
    } catch (error) {
      console.error("❌ Erro detalhado ao buscar leads:", error)

      let errorMessage = "Erro desconhecido ao carregar leads"

      if (error instanceof Error) {
        if (error.message.includes("Failed to fetch")) {
          errorMessage = "Erro de conexão. Verifique sua internet e tente novamente."
        } else if (error.message.includes("Unexpected end of JSON input")) {
          errorMessage = "Servidor retornou resposta vazia ou inválida"
        } else if (error.message.includes("NetworkError")) {
          errorMessage = "Erro de rede. Verifique sua conexão."
        } else if (error.message.includes("CORS")) {
          errorMessage = "Erro de permissão. Contate o suporte técnico."
        } else {
          errorMessage = error.message
        }
      }

      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      })

      // Em caso de erro, definir arrays vazios para evitar crashes
      setLeads([])
      setFilteredLeads([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeads()
  }, [])

  useEffect(() => {
    let filtered = leads

    if (searchTerm) {
      filtered = filtered.filter(
        (lead) =>
          lead.nomewpp?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lead.telefone?.includes(searchTerm) ||
          lead.email?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((lead) => lead.status_atendimento === statusFilter)
    }

    if (originFilter !== "all") {
      filtered = filtered.filter((lead) => lead.origem_lead === originFilter)
    }

    setFilteredLeads(filtered)
  }, [leads, searchTerm, statusFilter, originFilter])

  const stats = {
    total: leads.length,
    converted: leads.filter((l) => l.status_atendimento === "Convertido").length,
    withPhone: leads.filter((l) => l.telefone && l.telefone.length >= 10).length,
    withEmail: leads.filter((l) => l.email).length,
    scheduled: leads.filter((l) => l.data_agendamento).length,
  }

  const conversionRate = stats.total > 0 ? ((stats.converted / stats.total) * 100).toFixed(1) : "0"

  const handleEdit = (lead: Lead) => {
    console.log("✏️ Editando lead:", lead)
    setEditingLead(lead)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingLead(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Dashboard de Leads</h2>
          <p className="text-muted-foreground">Gerencie e monitore seus leads</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={fetchLeads} disabled={loading} variant="outline">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Lead
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">leads cadastrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Conversão</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversionRate}%</div>
            <p className="text-xs text-muted-foreground">
              {stats.converted} de {stats.total} convertidos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Com Telefone</CardTitle>
            <Phone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.withPhone}</div>
            <p className="text-xs text-muted-foreground">
              {stats.total > 0 ? ((stats.withPhone / stats.total) * 100).toFixed(1) : 0}% do total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Com Email</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.withEmail}</div>
            <p className="text-xs text-muted-foreground">
              {stats.total > 0 ? ((stats.withEmail / stats.total) * 100).toFixed(1) : 0}% do total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Agendamentos</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.scheduled}</div>
            <p className="text-xs text-muted-foreground">reuniões agendadas</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="leads">Gerenciar Leads</TabsTrigger>
          <TabsTrigger value="schedule">Agendamentos</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Leads Recentes</CardTitle>
                <CardDescription>Últimos leads cadastrados</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {leads.slice(0, 5).map((lead) => (
                    <div key={lead.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{lead.nomewpp || "Nome não informado"}</p>
                        <p className="text-sm text-muted-foreground">{lead.telefone}</p>
                      </div>
                      <Badge variant={lead.status_atendimento === "Convertido" ? "default" : "secondary"}>
                        {lead.status_atendimento}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Status</CardTitle>
                <CardDescription>Status dos leads</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {["Em andamento", "Convertido", "Perdido", "Qualificado"].map((status) => {
                    const count = leads.filter((l) => l.status_atendimento === status).length
                    const percentage = stats.total > 0 ? ((count / stats.total) * 100).toFixed(1) : "0"
                    return (
                      <div key={status} className="flex items-center justify-between">
                        <span className="text-sm">{status}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{count}</span>
                          <span className="text-xs text-muted-foreground">({percentage}%)</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="leads" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Filtros</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Buscar</label>
                  <Input
                    placeholder="Nome, telefone ou email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os status</SelectItem>
                      <SelectItem value="Em andamento">Em andamento</SelectItem>
                      <SelectItem value="Convertido">Convertido</SelectItem>
                      <SelectItem value="Perdido">Perdido</SelectItem>
                      <SelectItem value="Qualificado">Qualificado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Origem</label>
                  <Select value={originFilter} onValueChange={setOriginFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as origens</SelectItem>
                      <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      <SelectItem value="Instagram">Instagram</SelectItem>
                      <SelectItem value="Facebook">Facebook</SelectItem>
                      <SelectItem value="Site">Site</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm text-muted-foreground">
                  Mostrando {filteredLeads.length} de {leads.length} leads
                </p>
              </div>
            </CardContent>
          </Card>

          <LeadsTable leads={filteredLeads} onRefresh={fetchLeads} onEdit={handleEdit} />
        </TabsContent>

        <TabsContent value="schedule">
          <AgendamentosView leads={leads.filter((l) => l.data_agendamento)} />
        </TabsContent>

        <TabsContent value="analytics">
          <AnalyticsView leads={leads} />
        </TabsContent>
      </Tabs>

      <LeadsModal open={isModalOpen} onOpenChange={handleCloseModal} onSuccess={fetchLeads} editingLead={editingLead} />
    </div>
  )
}
