"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Lead {
  id: number
  nomewpp: string
  telefone: string
  email?: string
  origem_lead?: string
  status_atendimento: string
}

interface AnalyticsViewProps {
  leads: Lead[]
}

export function AnalyticsView({ leads }: AnalyticsViewProps) {
  // Calculate stats
  const withPhone = leads.filter((lead) => lead.telefone && lead.telefone.replace(/\D/g, "").length >= 10).length
  const withEmail = leads.filter((lead) => lead.email && lead.email.includes("@")).length
  const withBoth = leads.filter(
    (lead) => lead.telefone && lead.telefone.replace(/\D/g, "").length >= 10 && lead.email && lead.email.includes("@"),
  ).length
  const withNeither = leads.filter(
    (lead) =>
      (!lead.telefone || lead.telefone.replace(/\D/g, "").length < 10) && (!lead.email || !lead.email.includes("@")),
  ).length

  // Channel performance
  const channelStats = leads.reduce(
    (acc, lead) => {
      const channel = lead.origem_lead || "Desconhecida"
      if (!acc[channel]) {
        acc[channel] = { total: 0, converted: 0 }
      }
      acc[channel].total++
      if (lead.status_atendimento === "Convertido") {
        acc[channel].converted++
      }
      return acc
    },
    {} as Record<string, { total: number; converted: number }>,
  )

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Contact Statistics */}
        <Card>
          <CardHeader>
            <CardTitle>Estatísticas de Contato</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{withPhone}</div>
                <div className="text-sm text-blue-600">Com Telefone</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{withEmail}</div>
                <div className="text-sm text-green-600">Com Email</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{withBoth}</div>
                <div className="text-sm text-purple-600">Com Ambos</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{withNeither}</div>
                <div className="text-sm text-red-600">Sem Contato</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Completude de Dados</span>
                <span className="font-medium">
                  {leads.length > 0 ? (((withPhone + withEmail - withNeither) / leads.length) * 100).toFixed(1) : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{
                    width: `${leads.length > 0 ? ((withPhone + withEmail - withNeither) / leads.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Channel Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Performance por Canal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(channelStats).map(([channel, stats]) => {
                const conversionRate = stats.total > 0 ? ((stats.converted / stats.total) * 100).toFixed(1) : "0"
                return (
                  <div key={channel} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{channel}</span>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          {stats.converted}/{stats.total}
                        </div>
                        <div className="text-xs text-muted-foreground">{conversionRate}%</div>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all"
                        style={{ width: `${conversionRate}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Distribuição por Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {["Em andamento", "Convertido", "Perdido", "Qualificado"].map((status) => {
              const count = leads.filter((l) => l.status_atendimento === status).length
              const percentage = leads.length > 0 ? ((count / leads.length) * 100).toFixed(1) : "0"
              const colors = {
                "Em andamento": "bg-blue-50 text-blue-700 border-blue-200",
                Convertido: "bg-green-50 text-green-700 border-green-200",
                Perdido: "bg-red-50 text-red-700 border-red-200",
                Qualificado: "bg-yellow-50 text-yellow-700 border-yellow-200",
              }

              return (
                <div key={status} className={`p-4 rounded-lg border ${colors[status as keyof typeof colors]}`}>
                  <div className="text-2xl font-bold">{count}</div>
                  <div className="text-sm font-medium">{status}</div>
                  <div className="text-xs opacity-75">{percentage}% do total</div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
