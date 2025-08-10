"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Settings, Globe, Plus, Save, RefreshCw, Database } from "lucide-react"
import { EndpointsTable } from "./endpoints-table"
import { EndpointModal } from "./endpoint-modal"
import { useToast } from "@/hooks/use-toast"

interface Endpoint {
  id: string
  name: string
  url: string
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH"
  category: string
  description?: string
  isActive: boolean
  headers?: Record<string, string>
  created_at: string
  updated_at?: string
}

// Endpoints padrão do sistema
const DEFAULT_ENDPOINTS: Omit<Endpoint, "id" | "created_at">[] = [
  {
    name: "Consultar Leads",
    url: "https://n8n.billzap.com.br/webhook/consulta-tabelas-agente-v8",
    method: "GET",
    category: "leads",
    description: "Buscar todos os leads cadastrados",
    isActive: true,
  },
  {
    name: "Criar Lead",
    url: "https://n8n.billzap.com.br/webhook/criar-lead-dash",
    method: "POST",
    category: "leads",
    description: "Criar um novo lead",
    isActive: true,
  },
  {
    name: "Editar Lead",
    url: "https://n8n.billzap.com.br/webhook/editar-lead-dash",
    method: "POST",
    category: "leads",
    description: "Editar dados de um lead existente",
    isActive: true,
  },
  {
    name: "Deletar Lead",
    url: "https://n8n.billzap.com.br/webhook/deletar-dados-dash",
    method: "POST",
    category: "leads",
    description: "Deletar um lead específico",
    isActive: true,
  },
  {
    name: "Deletar Todos os Leads",
    url: "https://n8n.billzap.com.br/webhook/deletar-todos-dados-dash",
    method: "POST",
    category: "leads",
    description: "Deletar todos os leads (operação em massa)",
    isActive: true,
  },
  {
    name: "Gerenciar Instâncias WhatsApp",
    url: "https://n8n.billzap.com.br/webhook/gerenciador-banco-dados",
    method: "GET",
    category: "whatsapp",
    description: "Buscar todas as instâncias WhatsApp",
    isActive: true,
  },
  {
    name: "Criar Instância WhatsApp",
    url: "https://n8n.billzap.com.br/webhook/criar-instancias-evoapi",
    method: "POST",
    category: "whatsapp",
    description: "Criar nova instância WhatsApp",
    isActive: true,
  },
  {
    name: "Conectar Instância WhatsApp",
    url: "https://n8n.billzap.com.br/webhook/conectar-instancias-evoapi",
    method: "POST",
    category: "whatsapp",
    description: "Conectar instância WhatsApp (gerar QR Code)",
    isActive: true,
  },
  {
    name: "Desconectar Instância WhatsApp",
    url: "https://n8n.billzap.com.br/webhook/desconectar-instancias-evoapi",
    method: "POST",
    category: "whatsapp",
    description: "Desconectar instância WhatsApp",
    isActive: true,
  },
  {
    name: "Deletar Instância WhatsApp",
    url: "https://n8n.billzap.com.br/webhook/deletar-instancias-evoapi",
    method: "POST",
    category: "whatsapp",
    description: "Deletar instância WhatsApp",
    isActive: true,
  },
  {
    name: "Consultar Prompts",
    url: "https://n8n.billzap.com.br/webhook/consulta-prompts",
    method: "GET",
    category: "prompts",
    description: "Buscar todos os prompts cadastrados",
    isActive: true,
  },
  {
    name: "Criar Prompt",
    url: "https://n8n.billzap.com.br/webhook/criar-prompt",
    method: "POST",
    category: "prompts",
    description: "Criar um novo prompt",
    isActive: true,
  },
  {
    name: "Editar Prompt",
    url: "https://n8n.billzap.com.br/webhook/editar-prompt",
    method: "PATCH",
    category: "prompts",
    description: "Editar um prompt existente",
    isActive: true,
  },
  {
    name: "Deletar Prompt",
    url: "https://n8n.billzap.com.br/webhook/deletar-prompt",
    method: "DELETE",
    category: "prompts",
    description: "Deletar um prompt",
    isActive: true,
  },
  {
    name: "Relatórios WhatsApp",
    url: "https://n8n.billzap.com.br/webhook/dashboard-disparador-whats-infinity",
    method: "GET",
    category: "reports",
    description: "Buscar dados de disparos WhatsApp",
    isActive: true,
  },
  {
    name: "Verificar Instâncias",
    url: "https://n8n.billzap.com.br/webhook/verificador-de-instancias-dash",
    method: "GET",
    category: "reports",
    description: "Verificar status das instâncias",
    isActive: true,
  },
  {
    name: "Relatórios de Email",
    url: "https://n8n.billzap.com.br/webhook/dashboard-disparador-emails",
    method: "GET",
    category: "emails",
    description: "Buscar dados de disparos de email",
    isActive: true,
  },
]

export function ConfigDashboard() {
  const [endpoints, setEndpoints] = useState<Endpoint[]>([])
  const [filteredEndpoints, setFilteredEndpoints] = useState<Endpoint[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [methodFilter, setMethodFilter] = useState("all")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEndpoint, setEditingEndpoint] = useState<Endpoint | null>(null)
  const { toast } = useToast()

  // Carregar endpoints do localStorage
  const loadEndpoints = () => {
    setLoading(true)
    try {
      const savedEndpoints = localStorage.getItem("billzap-endpoints")
      if (savedEndpoints) {
        const parsed = JSON.parse(savedEndpoints)
        setEndpoints(parsed)
        setFilteredEndpoints(parsed)
        console.log("✅ Endpoints carregados do localStorage:", parsed.length)
      } else {
        // Se não há endpoints salvos, usar os padrão
        initializeDefaultEndpoints()
      }
    } catch (error) {
      console.error("❌ Erro ao carregar endpoints:", error)
      toast({
        title: "Erro",
        description: "Erro ao carregar configurações de endpoints",
        variant: "destructive",
      })
      initializeDefaultEndpoints()
    } finally {
      setLoading(false)
    }
  }

  // Inicializar com endpoints padrão
  const initializeDefaultEndpoints = () => {
    const defaultEndpoints: Endpoint[] = DEFAULT_ENDPOINTS.map((endpoint, index) => ({
      ...endpoint,
      id: `default-${index}`,
      created_at: new Date().toISOString(),
    }))

    setEndpoints(defaultEndpoints)
    setFilteredEndpoints(defaultEndpoints)
    saveEndpoints(defaultEndpoints)

    toast({
      title: "Endpoints inicializados",
      description: `${defaultEndpoints.length} endpoints padrão foram carregados`,
    })
  }

  // Salvar endpoints no localStorage
  const saveEndpoints = (endpointsToSave: Endpoint[]) => {
    try {
      localStorage.setItem("billzap-endpoints", JSON.stringify(endpointsToSave))
      console.log("✅ Endpoints salvos no localStorage")
    } catch (error) {
      console.error("❌ Erro ao salvar endpoints:", error)
      toast({
        title: "Erro",
        description: "Erro ao salvar configurações",
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    loadEndpoints()
  }, [])

  useEffect(() => {
    let filtered = endpoints

    if (searchTerm) {
      filtered = filtered.filter(
        (endpoint) =>
          endpoint.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          endpoint.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
          endpoint.description?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (categoryFilter !== "all") {
      filtered = filtered.filter((endpoint) => endpoint.category === categoryFilter)
    }

    if (methodFilter !== "all") {
      filtered = filtered.filter((endpoint) => endpoint.method === methodFilter)
    }

    setFilteredEndpoints(filtered)
  }, [endpoints, searchTerm, categoryFilter, methodFilter])

  const categories = [...new Set(endpoints.map((e) => e.category))]
  const methods = [...new Set(endpoints.map((e) => e.method))]

  const stats = {
    total: endpoints.length,
    active: endpoints.filter((e) => e.isActive).length,
    inactive: endpoints.filter((e) => !e.isActive).length,
    categories: categories.length,
  }

  const handleEdit = (endpoint: Endpoint) => {
    setEditingEndpoint(endpoint)
    setIsModalOpen(true)
  }

  const handleDelete = (endpointId: string) => {
    const endpoint = endpoints.find((e) => e.id === endpointId)
    if (!endpoint) return

    if (!confirm(`Tem certeza que deseja excluir o endpoint "${endpoint.name}"?`)) return

    const updatedEndpoints = endpoints.filter((e) => e.id !== endpointId)
    setEndpoints(updatedEndpoints)
    saveEndpoints(updatedEndpoints)

    toast({
      title: "Endpoint excluído",
      description: `Endpoint "${endpoint.name}" foi excluído com sucesso`,
    })
  }

  const handleToggleActive = (endpointId: string) => {
    const updatedEndpoints = endpoints.map((endpoint) =>
      endpoint.id === endpointId
        ? { ...endpoint, isActive: !endpoint.isActive, updated_at: new Date().toISOString() }
        : endpoint,
    )

    setEndpoints(updatedEndpoints)
    saveEndpoints(updatedEndpoints)

    const endpoint = updatedEndpoints.find((e) => e.id === endpointId)
    toast({
      title: `Endpoint ${endpoint?.isActive ? "ativado" : "desativado"}`,
      description: `Endpoint "${endpoint?.name}" foi ${endpoint?.isActive ? "ativado" : "desativado"}`,
    })
  }

  const handleSaveEndpoint = (endpointData: Omit<Endpoint, "id" | "created_at">) => {
    let updatedEndpoints: Endpoint[]

    if (editingEndpoint) {
      // Editar endpoint existente
      updatedEndpoints = endpoints.map((endpoint) =>
        endpoint.id === editingEndpoint.id
          ? {
              ...endpointData,
              id: editingEndpoint.id,
              created_at: editingEndpoint.created_at,
              updated_at: new Date().toISOString(),
            }
          : endpoint,
      )
    } else {
      // Criar novo endpoint
      const newEndpoint: Endpoint = {
        ...endpointData,
        id: `custom-${Date.now()}`,
        created_at: new Date().toISOString(),
      }
      updatedEndpoints = [...endpoints, newEndpoint]
    }

    setEndpoints(updatedEndpoints)
    saveEndpoints(updatedEndpoints)

    toast({
      title: `Endpoint ${editingEndpoint ? "atualizado" : "criado"}`,
      description: `Endpoint "${endpointData.name}" foi ${editingEndpoint ? "atualizado" : "criado"} com sucesso`,
    })

    setIsModalOpen(false)
    setEditingEndpoint(null)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingEndpoint(null)
  }

  const resetToDefaults = () => {
    if (
      !confirm(
        "Tem certeza que deseja resetar todos os endpoints para os valores padrão? Esta ação não pode ser desfeita.",
      )
    ) {
      return
    }

    initializeDefaultEndpoints()
    toast({
      title: "Endpoints resetados",
      description: "Todos os endpoints foram resetados para os valores padrão",
    })
  }

  const exportEndpoints = () => {
    try {
      const dataStr = JSON.stringify(endpoints, null, 2)
      const dataBlob = new Blob([dataStr], { type: "application/json" })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement("a")
      link.href = url
      link.download = `billzap-endpoints-${new Date().toISOString().split("T")[0]}.json`
      link.click()
      URL.revokeObjectURL(url)

      toast({
        title: "Endpoints exportados",
        description: "Arquivo de configuração foi baixado com sucesso",
      })
    } catch (error) {
      toast({
        title: "Erro na exportação",
        description: "Erro ao exportar configurações",
        variant: "destructive",
      })
    }
  }

  const importEndpoints = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const importedEndpoints = JSON.parse(e.target?.result as string)
        if (Array.isArray(importedEndpoints)) {
          setEndpoints(importedEndpoints)
          saveEndpoints(importedEndpoints)
          toast({
            title: "Endpoints importados",
            description: `${importedEndpoints.length} endpoints foram importados com sucesso`,
          })
        } else {
          throw new Error("Formato inválido")
        }
      } catch (error) {
        toast({
          title: "Erro na importação",
          description: "Arquivo inválido ou corrompido",
          variant: "destructive",
        })
      }
    }
    reader.readAsText(file)
    event.target.value = "" // Reset input
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Configurações do Sistema</h2>
          <p className="text-muted-foreground">Gerencie endpoints e configurações da aplicação</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={loadEndpoints} disabled={loading} variant="outline">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Recarregar
          </Button>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Endpoint
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Endpoints</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">endpoints configurados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Endpoints Ativos</CardTitle>
            <Settings className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
            <p className="text-xs text-muted-foreground">em uso no sistema</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Endpoints Inativos</CardTitle>
            <Settings className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.inactive}</div>
            <p className="text-xs text-muted-foreground">desabilitados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categorias</CardTitle>
            <Database className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.categories}</div>
            <p className="text-xs text-muted-foreground">categorias diferentes</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="endpoints" className="space-y-4">
        <TabsList>
          <TabsTrigger value="endpoints">Gerenciar Endpoints</TabsTrigger>
          <TabsTrigger value="backup">Backup & Restore</TabsTrigger>
          <TabsTrigger value="system">Configurações do Sistema</TabsTrigger>
        </TabsList>

        <TabsContent value="endpoints" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Filtros e Busca</CardTitle>
              <CardDescription>Encontre rapidamente os endpoints que você precisa</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <div className="space-y-2">
                  <Label>Buscar</Label>
                  <Input
                    placeholder="Nome, URL ou descrição..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Categoria</Label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as categorias</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Método HTTP</Label>
                  <Select value={methodFilter} onValueChange={setMethodFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os métodos</SelectItem>
                      {methods.map((method) => (
                        <SelectItem key={method} value={method}>
                          {method}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={() => {
                      setSearchTerm("")
                      setCategoryFilter("all")
                      setMethodFilter("all")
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
                  Mostrando {filteredEndpoints.length} de {endpoints.length} endpoints
                </p>
              </div>
            </CardContent>
          </Card>

          <EndpointsTable
            endpoints={filteredEndpoints}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleActive={handleToggleActive}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="backup" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Backup e Restauração</CardTitle>
              <CardDescription>Faça backup ou restaure suas configurações de endpoints</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Exportar Configurações</h3>
                  <p className="text-sm text-muted-foreground">
                    Baixe um arquivo JSON com todas as suas configurações de endpoints
                  </p>
                  <Button onClick={exportEndpoints} className="w-full">
                    <Save className="h-4 w-4 mr-2" />
                    Exportar Endpoints
                  </Button>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Importar Configurações</h3>
                  <p className="text-sm text-muted-foreground">
                    Carregue um arquivo JSON com configurações de endpoints
                  </p>
                  <div>
                    <input
                      type="file"
                      accept=".json"
                      onChange={importEndpoints}
                      className="hidden"
                      id="import-endpoints"
                    />
                    <Button asChild className="w-full bg-transparent" variant="outline">
                      <label htmlFor="import-endpoints" className="cursor-pointer">
                        <Database className="h-4 w-4 mr-2" />
                        Importar Endpoints
                      </label>
                    </Button>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-red-600">Zona de Perigo</h3>
                  <p className="text-sm text-muted-foreground">
                    Resetar todos os endpoints para os valores padrão do sistema
                  </p>
                  <Button onClick={resetToDefaults} variant="destructive">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Resetar para Padrão
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configurações do Sistema</CardTitle>
              <CardDescription>Configurações gerais da aplicação</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Timeout de Requisições (segundos)</Label>
                    <Input type="number" defaultValue="15" min="5" max="60" />
                    <p className="text-xs text-muted-foreground">Tempo limite para requisições HTTP</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Intervalo de Atualização (segundos)</Label>
                    <Input type="number" defaultValue="30" min="10" max="300" />
                    <p className="text-xs text-muted-foreground">Intervalo automático de atualização dos dados</p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button>
                    <Save className="h-4 w-4 mr-2" />
                    Salvar Configurações
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <EndpointModal
        open={isModalOpen}
        onOpenChange={handleCloseModal}
        onSave={handleSaveEndpoint}
        editingEndpoint={editingEndpoint}
      />
    </div>
  )
}
