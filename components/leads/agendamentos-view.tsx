"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, User } from "lucide-react"

interface Lead {
  id: number
  nomewpp: string
  telefone: string
  email?: string
  status_atendimento: string
  data_agendamento?: string
}

interface AgendamentosViewProps {
  leads: Lead[]
}

export function AgendamentosView({ leads }: AgendamentosViewProps) {
  const formatAgendaDate = (dateString: string) => {
    if (!dateString) return { date: "-", time: "-", dayName: "-" }

    try {
      const date = new Date(dateString)
      const today = new Date()
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      let dayName = date.toLocaleDateString("pt-BR", { weekday: "long" })
      if (date.toDateString() === today.toDateString()) dayName = "Hoje"
      else if (date.toDateString() === tomorrow.toDateString()) dayName = "Amanhã"

      return {
        date: date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }),
        time: date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
        dayName: dayName.charAt(0).toUpperCase() + dayName.slice(1),
      }
    } catch {
      return { date: "Data inválida", time: "-", dayName: "-" }
    }
  }

  const getAgendaCardClass = (dateString: string) => {
    if (!dateString) return ""

    try {
      const date = new Date(dateString)
      const today = new Date()
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      today.setHours(0, 0, 0, 0)
      tomorrow.setHours(0, 0, 0, 0)
      date.setHours(0, 0, 0, 0)

      if (date.getTime() === today.getTime()) return "border-l-4 border-l-green-500 bg-green-50"
      else if (date.getTime() === tomorrow.getTime()) return "border-l-4 border-l-yellow-500 bg-yellow-50"
      else if (date < today) return "border-l-4 border-l-gray-500 bg-gray-50 opacity-80"
      return "border-l-4 border-l-blue-500"
    } catch {
      return ""
    }
  }

  const formatPhone = (phone: string) => {
    if (!phone) return "-"
    const cleaned = phone.replace(/\D/g, "")
    if (cleaned.length === 13 && cleaned.startsWith("55")) {
      return `+${cleaned.slice(0, 2)} (${cleaned.slice(2, 4)}) ${cleaned.slice(4, 9)}-${cleaned.slice(9)}`
    } else if (cleaned.length === 11) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`
    }
    return phone
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      Convertido: "default",
      "Em andamento": "secondary",
      Perdido: "destructive",
      Qualificado: "outline",
    }
    return <Badge variant={variants[status] || "secondary"}>{status}</Badge>
  }

  // Stats
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const tomorrowOnly = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate())

  const agendaToday = leads.filter((lead) => {
    if (!lead.data_agendamento) return false
    try {
      const agendaDate = new Date(lead.data_agendamento)
      const agendaOnly = new Date(agendaDate.getFullYear(), agendaDate.getMonth(), agendaDate.getDate())
      return agendaOnly.getTime() === todayOnly.getTime()
    } catch {
      return false
    }
  }).length

  const agendaTomorrow = leads.filter((lead) => {
    if (!lead.data_agendamento) return false
    try {
      const agendaDate = new Date(lead.data_agendamento)
      const agendaOnly = new Date(agendaDate.getFullYear(), agendaDate.getMonth(), agendaDate.getDate())
      return agendaOnly.getTime() === tomorrowOnly.getTime()
    } catch {
      return false
    }
  }).length

  const sortedLeads = [...leads].sort((a, b) => {
    try {
      const dateA = new Date(a.data_agendamento || 0)
      const dateB = new Date(b.data_agendamento || 0)
      return dateA.getTime() - dateB.getTime()
    } catch {
      return 0
    }
  })

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hoje</CardTitle>
            <Calendar className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{agendaToday}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Amanhã</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{agendaTomorrow}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Esta Semana</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {
                leads.filter((lead) => {
                  if (!lead.data_agendamento) return false
                  try {
                    const agendaDate = new Date(lead.data_agendamento)
                    const startOfWeek = new Date(today)
                    startOfWeek.setDate(today.getDate() - today.getDay())
                    const endOfWeek = new Date(startOfWeek)
                    endOfWeek.setDate(startOfWeek.getDate() + 6)
                    const agendaOnly = new Date(agendaDate.getFullYear(), agendaDate.getMonth(), agendaDate.getDate())
                    return agendaOnly >= startOfWeek && agendaOnly <= endOfWeek
                  } catch {
                    return false
                  }
                }).length
              }
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <User className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{leads.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Agendamentos List */}
      <div className="space-y-4">
        {sortedLeads.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">Nenhum agendamento encontrado</h3>
              <p className="text-muted-foreground text-center">Não há reuniões agendadas no momento.</p>
            </CardContent>
          </Card>
        ) : (
          sortedLeads.map((lead) => {
            const agendaInfo = formatAgendaDate(lead.data_agendamento!)
            const cardClass = getAgendaCardClass(lead.data_agendamento!)

            return (
              <Card key={lead.id} className={`transition-all hover:shadow-md ${cardClass}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-6 w-6 text-blue-600" />
                          </div>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold">{lead.nomewpp || "Nome não informado"}</h3>
                          <div className="flex items-center gap-2 mt-1">{getStatusBadge(lead.status_atendimento)}</div>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground mb-2">📞 Contato</h4>
                          <div className="space-y-1">
                            <p className="text-sm">
                              <strong>Telefone:</strong> {formatPhone(lead.telefone)}
                            </p>
                            <p className="text-sm">
                              <strong>Email:</strong> {lead.email || "Não informado"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex-shrink-0 ml-6 text-right">
                      <div className="mb-2">
                        <Badge variant="outline" className="bg-blue-50 text-blue-700">
                          {agendaInfo.time}
                        </Badge>
                      </div>
                      <div className="text-sm font-medium mb-1">{agendaInfo.dayName}</div>
                      <div className="text-sm text-muted-foreground">{agendaInfo.date}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
