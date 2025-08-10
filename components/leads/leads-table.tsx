"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Edit, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Lead {
  id: number
  nomewpp: string
  telefone: string
  email?: string
  origem_lead?: string
  status_atendimento: string
  etapa_funil?: string
  pontuacao_lead?: number
  data_agendamento?: string
}

interface LeadsTableProps {
  leads: Lead[]
  onRefresh: () => void
  onEdit: (lead: Lead) => void
}

export function LeadsTable({ leads, onRefresh, onEdit }: LeadsTableProps) {
  const { toast } = useToast()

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

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-"
    try {
      return new Date(dateString).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch {
      return "Data inválida"
    }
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

  const handleDelete = async (leadId: number, leadName: string) => {
    if (!confirm(`Tem certeza que deseja excluir o lead "${leadName}"?`)) return

    try {
      console.log(`🗑️ Iniciando exclusão do lead ID: ${leadId}, Nome: ${leadName}`)

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000) // 15 segundos timeout

      const payload = {
        id: leadId,
        nome: leadName,
        action: "delete_lead",
      }

      console.log("📤 Payload enviado:", payload)

      const response = await fetch("https://n8n.billzap.com.br/webhook/deletar-dados-dash", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      console.log(`📥 Response status: ${response.status}`)
      console.log(`📥 Response headers:`, Object.fromEntries(response.headers.entries()))

      if (!response.ok) {
        let errorMessage = `Erro HTTP ${response.status}`
        try {
          const errorData = await response.text()
          console.error("❌ Erro da API:", errorData)
          if (errorData) {
            errorMessage += `: ${errorData}`
          }
        } catch (e) {
          console.error("❌ Erro ao ler resposta de erro:", e)
        }
        throw new Error(errorMessage)
      }

      // Tentar ler a resposta
      let responseData
      try {
        const responseText = await response.text()
        console.log("📄 Response text:", responseText)
        if (responseText) {
          responseData = JSON.parse(responseText)
          console.log("✅ Response data:", responseData)
        }
      } catch (e) {
        console.log("⚠️ Resposta não é JSON válido, assumindo sucesso")
      }

      console.log(`✅ Lead ${leadName} (ID: ${leadId}) excluído com sucesso`)

      toast({
        title: "Lead excluído",
        description: `Lead "${leadName}" foi excluído com sucesso`,
      })

      // Aguardar um pouco antes de atualizar
      setTimeout(() => {
        console.log("🔄 Atualizando lista de leads...")
        onRefresh()
      }, 1500)
    } catch (error) {
      console.error("❌ Erro detalhado ao excluir lead:", error)

      let errorMessage = "Erro desconhecido ao excluir lead"

      if (error instanceof Error) {
        if (error.name === "AbortError") {
          errorMessage = "Timeout: A operação demorou muito para responder (15s)"
          console.error("⏰ Timeout na requisição")
        } else if (error.message.includes("Failed to fetch")) {
          errorMessage = "Erro de conexão. Verifique sua internet e tente novamente."
          console.error("🌐 Erro de conexão de rede")
        } else if (error.message.includes("NetworkError")) {
          errorMessage = "Erro de rede. Verifique sua conexão."
          console.error("📡 Erro de rede")
        } else if (error.message.includes("CORS")) {
          errorMessage = "Erro de permissão. Contate o suporte técnico."
          console.error("🚫 Erro de CORS")
        } else {
          errorMessage = error.message
          console.error("🔥 Erro específico:", error.message)
        }
      }

      toast({
        title: "Erro ao excluir lead",
        description: errorMessage,
        variant: "destructive",
      })
    }
  }

  const handleDeleteAll = async () => {
    const confirmMessage = `⚠️ ATENÇÃO: Esta é uma ação IRREVERSÍVEL!

Você está prestes a excluir TODOS os ${leads.length} leads da base de dados.

Esta ação NÃO pode ser desfeita!

Digite "CONFIRMAR EXCLUSÃO" para prosseguir:`

    const userInput = prompt(confirmMessage)

    if (userInput !== "CONFIRMAR EXCLUSÃO") {
      toast({
        title: "Operação cancelada",
        description: "Exclusão em massa cancelada pelo usuário",
      })
      return
    }

    try {
      console.log(`🚨 INICIANDO EXCLUSÃO EM MASSA DE ${leads.length} LEADS`)

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 segundos para operação em massa

      const payload = {
        action: "delete_all_leads",
        confirmation: "CONFIRMAR EXCLUSÃO",
        total_leads: leads.length,
      }

      console.log("📤 Payload para exclusão em massa:", payload)

      const response = await fetch("https://n8n.billzap.com.br/webhook/deletar-todos-dados-dash", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      console.log(`📥 Response status (exclusão em massa): ${response.status}`)

      if (!response.ok) {
        let errorMessage = `Erro HTTP ${response.status}`
        try {
          const errorData = await response.text()
          console.error("❌ Erro da API (exclusão em massa):", errorData)
          if (errorData) {
            errorMessage += `: ${errorData}`
          }
        } catch (e) {
          console.error("❌ Erro ao ler resposta de erro:", e)
        }
        throw new Error(errorMessage)
      }

      let responseData
      try {
        const responseText = await response.text()
        console.log("📄 Response text (exclusão em massa):", responseText)
        if (responseText) {
          responseData = JSON.parse(responseText)
          console.log("✅ Response data (exclusão em massa):", responseData)
        }
      } catch (e) {
        console.log("⚠️ Resposta não é JSON válido, assumindo sucesso")
      }

      console.log(`✅ EXCLUSÃO EM MASSA CONCLUÍDA: ${leads.length} leads excluídos`)

      toast({
        title: "Exclusão em massa concluída",
        description: `Todos os ${leads.length} leads foram excluídos com sucesso`,
      })

      // Aguardar mais tempo para operação em massa
      setTimeout(() => {
        console.log("🔄 Atualizando lista após exclusão em massa...")
        onRefresh()
      }, 2000)
    } catch (error) {
      console.error("❌ Erro detalhado na exclusão em massa:", error)

      let errorMessage = "Erro desconhecido na exclusão em massa"

      if (error instanceof Error) {
        if (error.name === "AbortError") {
          errorMessage = "Timeout: A operação em massa demorou muito (30s)"
          console.error("⏰ Timeout na exclusão em massa")
        } else if (error.message.includes("Failed to fetch")) {
          errorMessage = "Erro de conexão na exclusão em massa"
          console.error("🌐 Erro de conexão na exclusão em massa")
        } else {
          errorMessage = error.message
          console.error("🔥 Erro específico na exclusão em massa:", error.message)
        }
      }

      toast({
        title: "Erro na exclusão em massa",
        description: errorMessage,
        variant: "destructive",
      })
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Lista de Leads ({leads.length})</CardTitle>
          <Button variant="destructive" size="sm" onClick={handleDeleteAll} disabled={leads.length === 0}>
            <Trash2 className="h-3 w-3 mr-2" />
            Excluir Todos
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Origem</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Etapa</TableHead>
                <TableHead>Pontuação</TableHead>
                <TableHead>Agendamento</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell className="font-medium">{lead.nomewpp || "Nome não informado"}</TableCell>
                  <TableCell>{formatPhone(lead.telefone)}</TableCell>
                  <TableCell className="max-w-xs truncate">{lead.email || "-"}</TableCell>
                  <TableCell>{lead.origem_lead ? <Badge variant="outline">{lead.origem_lead}</Badge> : "-"}</TableCell>
                  <TableCell>{getStatusBadge(lead.status_atendimento)}</TableCell>
                  <TableCell>{lead.etapa_funil || "-"}</TableCell>
                  <TableCell>
                    {lead.pontuacao_lead ? (
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 transition-all"
                            style={{ width: `${lead.pontuacao_lead}%` }}
                          />
                        </div>
                        <span className="text-sm">{lead.pontuacao_lead}</span>
                      </div>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    {lead.data_agendamento ? (
                      <div className="flex items-center gap-1 text-green-600">
                        📅 <span className="text-sm">{formatDate(lead.data_agendamento)}</span>
                      </div>
                    ) : (
                      <span className="text-gray-500">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="outline" onClick={() => onEdit(lead)}>
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDelete(lead.id, lead.nomewpp || "Lead")}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
