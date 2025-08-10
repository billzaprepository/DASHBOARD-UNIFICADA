"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MessageSquare, CheckCircle, XCircle, Clock, RefreshCw, Plus } from "lucide-react"
import { WhatsAppTable } from "./whatsapp-table"
import { CreateInstanceModal } from "./create-instance-modal"
import { QRCodeModal } from "./qrcode-modal"
import { DeleteModal } from "./delete-modal"
import { useToast } from "@/hooks/use-toast"

interface Instance {
  id: number
  nome_instancia: string
  numero_telefone: string
  status: "open" | "close" | "connecting" | "qrcode"
}

const API_BASE_URL = "https://n8n.billzap.com.br/webhook"

export function WhatsAppDashboard() {
  const [instances, setInstances] = useState<Instance[]>([])
  const [filteredInstances, setFilteredInstances] = useState<Instance[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isQRModalOpen, setIsQRModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [selectedInstance, setSelectedInstance] = useState<string>("")
  const { toast } = useToast()

  const fetchInstances = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/gerenciador-banco-dados`)
      if (!response.ok) throw new Error("Erro ao buscar dados")

      const data = await response.json()
      let processedInstances: Instance[] = []

      if (Array.isArray(data)) {
        processedInstances = data.filter((item) => item && item.nome_instancia && item.nome_instancia.trim() !== "")
      } else if (data && typeof data === "object" && data.nome_instancia) {
        processedInstances = [data]
      }

      setInstances(processedInstances)
      setFilteredInstances(processedInstances)

      toast({
        title: "Dados atualizados",
        description: `${processedInstances.length} instâncias carregadas`,
      })
    } catch (error) {
      console.error("Erro ao buscar instâncias:", error)
      toast({
        title: "Erro",
        description: "Erro ao carregar instâncias",
        variant: "destructive",
      })
      setInstances([])
      setFilteredInstances([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInstances()
  }, [])

  useEffect(() => {
    let filtered = instances

    if (searchTerm) {
      filtered = filtered.filter(
        (instance) =>
          instance.nome_instancia.toLowerCase().includes(searchTerm.toLowerCase()) ||
          instance.numero_telefone.includes(searchTerm),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((instance) => instance.status === statusFilter)
    }

    setFilteredInstances(filtered)
  }, [instances, searchTerm, statusFilter])

  const stats = {
    total: instances.length,
    open: instances.filter((i) => i.status === "open").length,
    close: instances.filter((i) => i.status === "close").length,
    connecting: instances.filter((i) => i.status === "connecting").length,
  }

  const handleManageInstance = (instanceName: string, status: string) => {
    setSelectedInstance(instanceName)

    if (status === "close" || status === "qrcode") {
      setIsQRModalOpen(true)
    } else if (status === "open") {
      if (confirm(`Tem certeza que deseja desconectar a instância "${instanceName}"?`)) {
        disconnectInstance(instanceName)
      }
    }
  }

  const disconnectInstance = async (instanceName: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/desconectar-instancias-evoapi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: instanceName }),
      })

      if (!response.ok) throw new Error("Erro ao desconectar")

      toast({
        title: "Instância desconectada",
        description: `Instância "${instanceName}" foi desconectada`,
      })

      setTimeout(() => fetchInstances(), 1000)
    } catch (error) {
      console.error("Erro ao desconectar:", error)
      toast({
        title: "Erro",
        description: "Erro ao desconectar instância",
        variant: "destructive",
      })
    }
  }

  const handleDeleteInstance = (instanceName: string) => {
    setSelectedInstance(instanceName)
    setIsDeleteModalOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Dashboard WhatsApp</h2>
          <p className="text-muted-foreground">Gerencie suas instâncias WhatsApp</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={fetchInstances} disabled={loading} variant="outline">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Criar Instância
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Instâncias</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">instâncias cadastradas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Instâncias Abertas</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.open}</div>
            <p className="text-xs text-muted-foreground">conectadas e funcionando</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Instâncias Fechadas</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.close}</div>
            <p className="text-xs text-muted-foreground">desconectadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conectando</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.connecting}</div>
            <p className="text-xs text-muted-foreground">em processo de conexão</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros e Busca</CardTitle>
          <CardDescription>Encontre rapidamente as instâncias que você precisa</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Buscar por nome da instância ou número de telefone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Status</SelectItem>
                <SelectItem value="open">✅ Abertas</SelectItem>
                <SelectItem value="close">❌ Fechadas</SelectItem>
                <SelectItem value="connecting">🔄 Conectando</SelectItem>
                <SelectItem value="qrcode">📱 Aguardando QR</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="mt-4">
            <p className="text-sm text-muted-foreground">
              Mostrando {filteredInstances.length} de {instances.length} instâncias
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <WhatsAppTable
        instances={filteredInstances}
        loading={loading}
        onManage={handleManageInstance}
        onDelete={handleDeleteInstance}
      />

      {/* Modals */}
      <CreateInstanceModal open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen} onSuccess={fetchInstances} />

      <QRCodeModal
        open={isQRModalOpen}
        onOpenChange={setIsQRModalOpen}
        instanceName={selectedInstance}
        onSuccess={fetchInstances}
      />

      <DeleteModal
        open={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        instanceName={selectedInstance}
        onSuccess={fetchInstances}
      />
    </div>
  )
}
