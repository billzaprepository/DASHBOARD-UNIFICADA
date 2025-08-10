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

interface DisparoData {
  id?: number
  instancias?: string
  status_envio?: string | boolean
  data_envio?: string
  numero_destinatario?: string
  mensagem?: string
}

interface ReportsChartsProps {
  disparos: DisparoData[]
  periodo: string
  loading: boolean
}

export function ReportsCharts({ disparos, periodo, loading }: ReportsChartsProps) {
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

  disparos.forEach((item) => {
    const dia = item.data_envio ? item.data_envio.substring(0, 10) : ""
    if (totalPorDia.hasOwnProperty(dia)) {
      totalPorDia[dia]++
    }
  })

  const dadosGraficoBarras = diasPeriodo.map((dia) => ({
    data: formatarData(dia),
    total: totalPorDia[dia],
  }))

  // Preparar dados para gráfico de pizza (por instância)
  const totalPorInstancia: Record<string, number> = {}

  disparos.forEach((item) => {
    const instancia = item.instancias || "Instância Desconhecida"
    totalPorInstancia[instancia] = (totalPorInstancia[instancia] || 0) + 1
  })

  const instanciasOrdenadas = Object.entries(totalPorInstancia)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)

  const dadosGraficoPizza = instanciasOrdenadas.map(([instancia, total]) => ({
    name: instancia,
    value: total,
  }))

  const cores = [
    "#36A2EB",
    "#FF6384",
    "#FFCE56",
    "#4CAF50",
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

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Gráfico de Barras - Mensagens por Dia */}
      <Card>
        <CardHeader>
          <CardTitle>Mensagens enviadas por dia ({periodoTexto})</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dadosGraficoBarras}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="data" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#36A2EB" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Gráfico de Pizza - Top 10 Instâncias */}
      <Card>
        <CardHeader>
          <CardTitle>Top 10 Instâncias com mais mensagens enviadas</CardTitle>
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
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
