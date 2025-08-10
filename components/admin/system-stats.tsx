"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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

interface SystemStatsProps {
  clients: Client[]
}

export function SystemStats({ clients }: SystemStatsProps) {
  // Dados para gráfico de barras - uso por cliente
  const usageData = clients.map((client) => ({
    name: client.company,
    leads: client.usage_stats.leads,
    messages: client.usage_stats.whatsapp_messages,
    prompts: client.usage_stats.prompts,
    emails: client.usage_stats.emails,
  }))

  // Dados para gráfico de pizza - distribuição de planos
  const planDistribution = clients.reduce(
    (acc, client) => {
      acc[client.subscription_plan] = (acc[client.subscription_plan] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const planData = Object.entries(planDistribution).map(([plan, count]) => ({
    name: plan === "basic" ? "Básico" : plan === "pro" ? "Pro" : "Enterprise",
    value: count,
  }))

  // Dados para gráfico de barras - status dos clientes
  const statusData = [
    {
      name: "Ativos",
      count: clients.filter((c) => c.status === "active").length,
    },
    {
      name: "Inativos",
      count: clients.filter((c) => c.status === "inactive").length,
    },
    {
      name: "Suspensos",
      count: clients.filter((c) => c.status === "suspended").length,
    },
  ]

  const colors = ["#36A2EB", "#FF6384", "#FFCE56", "#4CAF50", "#8E44AD"]

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Gráfico de Uso por Cliente */}
        <Card>
          <CardHeader>
            <CardTitle>Uso por Cliente</CardTitle>
            <CardDescription>Comparativo de uso entre clientes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={usageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="leads" fill="#36A2EB" name="Leads" />
                <Bar dataKey="messages" fill="#FF6384" name="Mensagens" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gráfico de Distribuição de Planos */}
        <Card>
          <CardHeader>
            <CardTitle>Distribuição de Planos</CardTitle>
            <CardDescription>Clientes por tipo de plano</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={planData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {planData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Status dos Clientes */}
        <Card>
          <CardHeader>
            <CardTitle>Status dos Clientes</CardTitle>
            <CardDescription>Distribuição por status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#4CAF50" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Resumo Geral */}
        <Card>
          <CardHeader>
            <CardTitle>Resumo Geral</CardTitle>
            <CardDescription>Estatísticas consolidadas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total de Leads:</span>
                <span className="text-lg font-bold">{clients.reduce((sum, c) => sum + c.usage_stats.leads, 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total de Mensagens:</span>
                <span className="text-lg font-bold">
                  {clients.reduce((sum, c) => sum + c.usage_stats.whatsapp_messages, 0)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total de Prompts:</span>
                <span className="text-lg font-bold">{clients.reduce((sum, c) => sum + c.usage_stats.prompts, 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total de Emails:</span>
                <span className="text-lg font-bold">{clients.reduce((sum, c) => sum + c.usage_stats.emails, 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Cliente Mais Ativo:</span>
                <span className="text-sm font-bold">
                  {clients.length > 0
                    ? clients.reduce((prev, current) =>
                        prev.usage_stats.leads > current.usage_stats.leads ? prev : current,
                      ).company
                    : "N/A"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
