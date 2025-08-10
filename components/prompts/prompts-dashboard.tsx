"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Brain, FileText, Tag, TrendingUp, RefreshCw, Plus, Search } from "lucide-react"
import { PromptsTable } from "./prompts-table"
import { PromptsModal } from "./prompts-modal"
import { CategoriesView } from "./categories-view"
import { useToast } from "@/hooks/use-toast"

interface Prompt {
  id: number
  title: string
  category?: string
  description?: string
  conteudo: string
  status?: string
  priority?: string
  created_at: string
  updated_at?: string
}

const API_BASE_URL = "https://n8n.billzap.com.br/webhook"

export function PromptsDashboard() {
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [filteredPrompts, setFilteredPrompts] = useState<Prompt[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null)
  const { toast } = useToast()

  const fetchPrompts = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/consulta-prompts`)
      if (!response.ok) throw new Error("Erro ao buscar prompts")

      const data = await response.json()
      const processedPrompts = Array.isArray(data) ? data : []

      setPrompts(processedPrompts)
      setFilteredPrompts(processedPrompts)

      toast({
        title: "Dados atualizados",
        description: `${processedPrompts.length} prompts carregados com sucesso`,
      })
    } catch (error) {
      console.error("Erro ao buscar prompts:", error)
      toast({
        title: "Erro",
        description: "Erro ao carregar prompts",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPrompts()
  }, [])

  useEffect(() => {
    let filtered = prompts

    if (searchTerm) {
      filtered = filtered.filter(
        (prompt) =>
          prompt.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          prompt.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          prompt.conteudo?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (categoryFilter !== "all") {
      filtered = filtered.filter((prompt) => prompt.category === categoryFilter)
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((prompt) => prompt.status === statusFilter)
    }

    if (priorityFilter !== "all") {
      filtered = filtered.filter((prompt) => prompt.priority === priorityFilter)
    }

    setFilteredPrompts(filtered)
  }, [prompts, searchTerm, categoryFilter, statusFilter, priorityFilter])

  // Get unique values for filters
  const categories = [...new Set(prompts.map((p) => p.category).filter(Boolean))]
  const statuses = [...new Set(prompts.map((p) => p.status).filter(Boolean))]
  const priorities = [...new Set(prompts.map((p) => p.priority).filter(Boolean))]

  const stats = {
    total: prompts.length,
    active: prompts.filter((p) => p.status === "ativo" || p.status === "active").length,
    categories: categories.length,
    highPriority: prompts.filter((p) => p.priority === "alta" || p.priority === "high").length,
  }

  const handleEdit = (prompt: Prompt) => {
    setEditingPrompt(prompt)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingPrompt(null)
  }

  const clearFilters = () => {
    setSearchTerm("")
    setCategoryFilter("all")
    setStatusFilter("all")
    setPriorityFilter("all")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Gestão de Prompts IA</h2>
          <p className="text-muted-foreground">Gerencie prompts para agentes de inteligência artificial</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={fetchPrompts} disabled={loading} variant="outline">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Prompt
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Prompts</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">prompts cadastrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prompts Ativos</CardTitle>
            <FileText className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
            <p className="text-xs text-muted-foreground">em uso no sistema</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categorias</CardTitle>
            <Tag className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.categories}</div>
            <p className="text-xs text-muted-foreground">categorias diferentes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alta Prioridade</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.highPriority}</div>
            <p className="text-xs text-muted-foreground">prompts prioritários</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="prompts">Gerenciar Prompts</TabsTrigger>
          <TabsTrigger value="categories">Categorias</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Prompts Recentes</CardTitle>
                <CardDescription>Últimos prompts criados</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {prompts
                    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                    .slice(0, 5)
                    .map((prompt) => (
                      <div key={prompt.id} className="flex items-start justify-between">
                        <div className="space-y-1">
                          <p className="font-medium text-sm">{prompt.title}</p>
                          <div className="flex items-center gap-2">
                            {prompt.category && (
                              <Badge variant="outline" className="text-xs">
                                {prompt.category}
                              </Badge>
                            )}
                            {prompt.status && (
                              <Badge
                                variant={
                                  prompt.status === "ativo" || prompt.status === "active" ? "default" : "secondary"
                                }
                                className="text-xs"
                              >
                                {prompt.status}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(prompt.created_at).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Categoria</CardTitle>
                <CardDescription>Prompts organizados por categoria</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {categories.map((category) => {
                    const count = prompts.filter((p) => p.category === category).length
                    const percentage = stats.total > 0 ? ((count / stats.total) * 100).toFixed(1) : "0"
                    return (
                      <div key={category} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{category}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{count}</span>
                          <span className="text-xs text-muted-foreground">({percentage}%)</span>
                        </div>
                      </div>
                    )
                  })}
                  {categories.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">Nenhuma categoria encontrada</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="prompts" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                Filtros e Busca
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Buscar</label>
                  <Input
                    placeholder="Título, descrição ou conteúdo..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Categoria</label>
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
                  <label className="text-sm font-medium">Status</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os status</SelectItem>
                      {statuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Prioridade</label>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as prioridades</SelectItem>
                      {priorities.map((priority) => (
                        <SelectItem key={priority} value={priority}>
                          {priority}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button onClick={clearFilters} variant="outline" className="w-full bg-transparent">
                    Limpar Filtros
                  </Button>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm text-muted-foreground">
                  Mostrando {filteredPrompts.length} de {prompts.length} prompts
                </p>
              </div>
            </CardContent>
          </Card>

          <PromptsTable prompts={filteredPrompts} onRefresh={fetchPrompts} onEdit={handleEdit} loading={loading} />
        </TabsContent>

        <TabsContent value="categories">
          <CategoriesView prompts={prompts} />
        </TabsContent>
      </Tabs>

      <PromptsModal
        open={isModalOpen}
        onOpenChange={handleCloseModal}
        onSuccess={fetchPrompts}
        editingPrompt={editingPrompt}
      />
    </div>
  )
}
