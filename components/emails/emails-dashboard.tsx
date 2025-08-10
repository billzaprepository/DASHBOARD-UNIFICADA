"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Mail, Send, Calendar, TrendingUp, RefreshCw } from "lucide-react"
import { EmailsTable } from "./emails-table"
import { EmailsCharts } from "./emails-charts"
import { useToast } from "@/hooks/use-toast"

interface EmailData {
  id?: number
  email_remetente?: string
  status_envio?: string | boolean
  data_envio?: string
  email_destinatario?: string
  assunto?: string
  corpo_email?: string
}

const API_BASE_URL = "https://n8n.billzap.com.br/webhook"

export function EmailsDashboard() {
  const [emails, setEmails] = useState<EmailData[]>([])
  const [loading, setLoading] = useState(true)
  const [periodo, setPeriodo] = useState("semana")
  const { toast } = useToast()

  const fetchEmails = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard-disparador-emails`)
      if (!response.ok) throw new Error("Erro ao buscar dados de emails")

      const data = await response.json()
      const processedData = Array.isArray(data) ? data : []
      setEmails(processedData)

      toast({
        title: "Dados atualizados",
        description: `${processedData.length} registros de emails carregados`,
      })
    } catch (error) {
      console.error("Erro ao buscar emails:", error)
      toast({
        title: "Erro",
        description: "Erro ao carregar dados de emails",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmails()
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

  // Filtrar emails enviados no período
  const emailsEnviados = emails.filter(
    (item) =>
      (item.status_envio === "true" || item.status_envio === true || item.status_envio === "enviado") &&
      filtrarPorPeriodo(item.data_envio || "", periodo),
  )

  // Calcular estatísticas
  const stats = {
    totalEmails: emailsEnviados.length,
    remetentesUnicos: [...new Set(emailsEnviados.map((e) => e.email_remetente).filter(Boolean))].length,
    destinatariosUnicos: [...new Set(emailsEnviados.map((e) => e.email_destinatario).filter(Boolean))].length,
    periodoTexto:
      {
        dia: "Hoje",
        semana: "Últimos 7 dias",
        mes: "Últimos 30 dias",
        ano: "Últimos 365 dias",
      }[periodo] || periodo,
  }

  // Calcular taxa de envio (emails por dia)
  const calcularTaxaEnvio = () => {
    if (emailsEnviados.length === 0) return "0"

    const diasPeriodo =
      {
        dia: 1,
        semana: 7,
        mes: 30,
        ano: 365,
      }[periodo] || 1

    return (emailsEnviados.length / diasPeriodo).toFixed(1)
  }

  // Top remetente
  const topRemetente = () => {
    const remetentesCount: Record<string, number> = {}
    emailsEnviados.forEach((email) => {
      const remetente = email.email_remetente || "Desconhecido"
      remetentesCount[remetente] = (remetentesCount[remetente] || 0) + 1
    })

    const topEntry = Object.entries(remetentesCount).sort((a, b) => b[1] - a[1])[0]
    return topEntry ? `${topEntry[0]} (${topEntry[1]})` : "Nenhum"
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Dashboard de Emails Enviados</h2>
          <p className="text-muted-foreground">Monitore e analise seus disparos de email</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={fetchEmails} disabled={loading} variant="outline">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Emails</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.totalEmails}</div>
            <p className="text-xs text-muted-foreground">emails enviados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Remetentes Únicos</CardTitle>
            <Send className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.remetentesUnicos}</div>
            <p className="text-xs text-muted-foreground">contas diferentes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Destinatários Únicos</CardTitle>
            <Mail className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.destinatariosUnicos}</div>
            <p className="text-xs text-muted-foreground">pessoas alcançadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Período Selecionado</CardTitle>
            <Calendar className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.periodoTexto}</div>
            <p className="text-xs text-muted-foreground">filtro ativo</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Envio</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{calcularTaxaEnvio()}</div>
            <p className="text-xs text-muted-foreground">emails/dia</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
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
                  <SelectItem value="dia">Hoje (dia completo)</SelectItem>
                  <SelectItem value="semana">Últimos 7 dias</SelectItem>
                  <SelectItem value="mes">Últimos 30 dias</SelectItem>
                  <SelectItem value="ano">Últimos 365 dias</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-sm">
                {stats.totalEmails} emails encontrados
              </Badge>
              <Badge variant="secondary" className="text-sm">
                Top: {topRemetente()}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <EmailsCharts emails={emailsEnviados} periodo={periodo} loading={loading} />

      {/* Table */}
      <EmailsTable emails={emailsEnviados} periodo={periodo} loading={loading} />
    </div>
  )
}
