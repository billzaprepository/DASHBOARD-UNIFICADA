"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Send, Server, Power, Calendar, Clock, RefreshCw, BarChart3 } from "lucide-react"
import { ReportsTable } from "./reports-table"
import { ReportsCharts } from "./reports-charts"
import { useToast } from "@/hooks/use-toast"

interface DisparoData {
  id?: number
  instancias?: string
  status_envio?: string | boolean
  data_envio?: string
  numero_destinatario?: string
  mensagem?: string
}

interface InstanciaData {
  id?: number
  nome_instancia?: string
  status_da_instancia?: string
}

const API_BASE_URL = "https://n8n.billzap.com.br/webhook"

export function ReportsDashboard() {
  const [disparos, setDisparos] = useState<DisparoData[]>([])
  const [instancias, setInstancias] = useState<InstanciaData[]>([])
  const [loading, setLoading] = useState(true)
  const [periodo, setPeriodo] = useState("semana")
  const { toast } = useToast()

  const fetchDisparos = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard-disparador-whats-infinity`)
      if (!response.ok) throw new Error("Erro ao buscar dados de disparos")

      const data = await response.json()
      const processedData = Array.isArray(data) ? data : []
      setDisparos(processedData)

      toast({
        title: "Dados atualizados",
        description: `${processedData.length} registros de disparos carregados`,
      })
    } catch (error) {
      console.error("Erro ao buscar disparos:", error)
      toast({
        title: "Erro",
        description: "Erro ao carregar dados de disparos",
        variant: "destructive",
      })
    }
  }

  const fetchInstancias = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/verificador-de-instancias-dash`)
      if (!response.ok) throw new Error("Erro ao buscar instâncias")

      const data = await response.json()
      const processedData = Array.isArray(data) ? data : []
      setInstancias(processedData)
    } catch (error) {
      console.error("Erro ao buscar instâncias:", error)
      toast({
        title: "Aviso",
        description: "Não foi possível carregar status das instâncias",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchAllData = async () => {
    await Promise.all([fetchDisparos(), fetchInstancias()])
  }

  useEffect(() => {
    fetchAllData()
  }, [])

  // Filtrar dados por período
  const filtrarPorPeriodo = (dataHoraStr: string, periodoSelecionado: string) => {
    if (!dataHoraStr) return false
    const data = new Date(dataHoraStr)
    const hojeFim = new Date()
    hojeFim.setHours(23, 59, 59, 999)
    let inicio: Date

    switch (periodoSelecionado) {
      case "dia":
        inicio = new Date()
        inicio.setHours(0, 0, 0, 0)
        break
      case "semana":
        inicio = new Date()
        inicio.setHours(0, 0, 0, 0)
        inicio.setDate(inicio.getDate() - 6)
        break
      case "mes":
        inicio = new Date()
        inicio.setHours(0, 0, 0, 0)
        inicio.setDate(inicio.getDate() - 29)
        break
      case "ano":
        inicio = new Date()
        inicio.setHours(0, 0, 0, 0)
        inicio.setDate(inicio.getDate() - 364)
        break
      default:
        return false
    }

    return data >= inicio && data <= hojeFim
  }

  // Filtrar disparos enviados no período
  const disparosEnviados = disparos.filter(
    (item) =>
      (item.status_envio === "true" || item.status_envio === true || item.status_envio === "enviado") &&
      filtrarPorPeriodo(item.data_envio || "", periodo),
  )

  // Calcular estatísticas
  const stats = {
    totalDisparos: disparosEnviados.length,
    instanciasAtivas: instancias.filter((i) => String(i.status_da_instancia).toLowerCase() === "open").length,
    instanciasDesativadas: instancias.filter((i) => String(i.status_da_instancia).toLowerCase() === "close").length,
    periodoTexto:
      {
        dia: "Hoje",
        semana: "Últimos 7 dias",
        mes: "Últimos 30 dias",
        ano: "Últimos 365 dias",
      }[periodo] || periodo,
  }

  // Calcular tempo médio entre disparos
  const calcularTempoMedio = () => {
    if (disparosEnviados.length < 2) return "-"

    const datasOrdenadas = disparosEnviados
      .map((i) => new Date(i.data_envio || ""))
      .sort((a, b) => a.getTime() - b.getTime())

    let somaIntervalos = 0
    let contadorIntervalos = 0

    for (let i = 1; i < datasOrdenadas.length; i++) {
      somaIntervalos += (datasOrdenadas[i].getTime() - datasOrdenadas[i - 1].getTime()) / 1000
      contadorIntervalos++
    }

    return contadorIntervalos > 0 ? (somaIntervalos / contadorIntervalos).toFixed(1) : "-"
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Relatórios de Disparos WhatsApp</h2>
          <p className="text-muted-foreground">Monitore e analise seus disparos de mensagens</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={fetchAllData} disabled={loading} variant="outline">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="bg-gray-900 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Disparos</CardTitle>
            <Send className="h-8 w-8 text-white" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalDisparos}</div>
            <p className="text-xs text-gray-300">mensagens enviadas</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Instâncias Ativas</CardTitle>
            <Server className="h-8 w-8 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-400">{stats.instanciasAtivas}</div>
            <p className="text-xs text-gray-300">conectadas</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Instâncias Desativadas</CardTitle>
            <Power className="h-8 w-8 text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-400">{stats.instanciasDesativadas}</div>
            <p className="text-xs text-gray-300">desconectadas</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Período Selecionado</CardTitle>
            <Calendar className="h-8 w-8 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-400">{stats.periodoTexto}</div>
            <p className="text-xs text-gray-300">filtro ativo</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">T.M. Médio (seg)</CardTitle>
            <Clock className="h-8 w-8 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-400">{calcularTempoMedio()}</div>
            <p className="text-xs text-gray-300">entre disparos</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Filtros de Período
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="space-y-2">
              <label className="text-sm font-medium">Filtrar por período:</label>
              <Select value={periodo} onValueChange={setPeriodo}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dia">Hoje</SelectItem>
                  <SelectItem value="semana">Últimos 7 dias</SelectItem>
                  <SelectItem value="mes">Últimos 30 dias</SelectItem>
                  <SelectItem value="ano">Últimos 365 dias</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-sm">
                {stats.totalDisparos} disparos encontrados
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <ReportsCharts disparos={disparosEnviados} periodo={periodo} loading={loading} />

      {/* Table */}
      <ReportsTable disparos={disparosEnviados} periodo={periodo} loading={loading} />
    </div>
  )
}
