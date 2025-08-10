"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"

interface EmailData {
  id?: number
  email_remetente?: string
  status_envio?: string | boolean
  data_envio?: string
  email_destinatario?: string
  assunto?: string
  corpo_email?: string
}

interface EmailsChartsProps {
  emails: EmailData[]
  periodo: string
  loading: boolean
}

export function EmailsCharts({ emails, periodo, loading }: EmailsChartsProps) {
  const formatarData = (dataISO: string) => {
    const d = new Date(dataISO + "T00:00:00")
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
  }

  const obterIntervaloDias = (periodoSelecionado: string) => {
    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)
    let inicio: Date

    switch (periodoSelecionado) {
      case "dia":
        inicio = new Date(hoje)
        break
      case "semana":
        inicio = new Date(hoje)
        inicio.setDate(hoje.getDate() - 6)
        break
      case "mes":
        inicio = new Date(hoje)
        inicio.setDate(hoje.getDate() - 29)
        break
      case "ano":
        inicio = new Date(hoje)
        inicio.setDate(hoje.getDate() - 364)
        break
      default:
        inicio = new Date(hoje)
        break
    }

    const fim = new Date(hoje)
    const datas = []
    const current = new Date(inicio)

    while (current <= fim) {
      datas.push(current.toISOString().substring(0, 10))
      current.setDate(current.getDate() + 1)
    }

    return datas
  }

  // Preparar dados para gráfico de barras (por dia)
  const diasPeriodo = obterIntervaloDias(periodo)
  const totalPorDia: Record<string, number> = {}

  diasPeriodo.forEach((dia) => {
    totalPorDia[dia] = 0
  })

  emails.forEach((item) => {
    const dia = item.data_envio ? item.data_envio.substring(0, 10) : ""
    if (totalPorDia.hasOwnProperty(dia)) {
      totalPorDia[dia]++
    }
  })

  const dadosGraficoBarras = diasPeriodo.map((dia) => ({
    data: formatarData(dia),
    total: totalPorDia[dia],
  }))

  // Preparar dados para gráfico de pizza (por remetente)
  const totalPorRemetente: Record<string, number> = {}

  emails.forEach((item) => {
    const remetente = item.email_remetente || "Remetente Desconhecido"
    totalPorRemetente[remetente] = (totalPorRemetente[remetente] || 0) + 1
  })

  const remetentesOrdenados = Object.entries(totalPorRemetente)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)

  const dadosGraficoPizza = remetentesOrdenados.map(([remetente, total]) => ({
    name: remetente.length > 20 ? remetente.substring(0, 20) + "..." : remetente,
    fullName: remetente,
    value: total,
  }))

  const cores = [
    "#4CAF50",
    "#FF6384",
    "#36A2EB",
    "#FFCE56",
    "#8E44AD",
    "#E67E22",
    "#1ABC9C",
    "#C0392B",
    "#2C3E50",
    "#F39C12",
  ]

  const periodoTexto =
    {
      dia: "Hoje",
      semana: "Últimos 7 dias",
      mes: "Últimos 30 dias",
      ano: "Últimos 365 dias",
    }[periodo] || periodo

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
          </CardContent>
        </Card>
      </div>
    )
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border rounded shadow-lg">
          <p className="font-medium">{data.fullName || label}</p>
          <p className="text-sm text-muted-foreground">
            Emails: <span className="font-medium text-foreground">{payload[0].value}</span>
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Gráfico de Barras - Emails por Dia */}
      <Card>
        <CardHeader>
          <CardTitle>Emails enviados por dia ({periodoTexto})</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dadosGraficoBarras}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="data" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#4CAF50" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Gráfico de Pizza - Top 10 Remetentes */}
      <Card>
        <CardHeader>
          <CardTitle>Top 10 Remetentes - {periodoTexto}</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dadosGraficoPizza}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {dadosGraficoPizza.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={cores[index % cores.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
