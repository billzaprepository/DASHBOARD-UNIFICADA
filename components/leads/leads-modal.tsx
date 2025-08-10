"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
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
  created_at: string
}

interface LeadsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  editingLead?: Lead | null
}

export function LeadsModal({ open, onOpenChange, onSuccess, editingLead }: LeadsModalProps) {
  const [loading, setLoading] = useState(false)
  const [hasSchedule, setHasSchedule] = useState(false)
  const { toast } = useToast()

  const isEditing = !!editingLead

  // Resetar formulário quando modal abrir/fechar ou lead mudar
  useEffect(() => {
    if (open && editingLead) {
      // Preencher formulário com dados do lead para edição
      setTimeout(() => {
        const form = document.getElementById("lead-form") as HTMLFormElement
        if (form) {
          const nomeInput = form.querySelector('[name="nome"]') as HTMLInputElement
          const telefoneInput = form.querySelector('[name="telefone"]') as HTMLInputElement
          const emailInput = form.querySelector('[name="email"]') as HTMLInputElement
          const pontuacaoInput = form.querySelector('[name="pontuacao"]') as HTMLInputElement
          const dataAgendamentoInput = form.querySelector('[name="dataAgendamento"]') as HTMLInputElement

          if (nomeInput) nomeInput.value = editingLead.nomewpp || ""
          if (telefoneInput) telefoneInput.value = editingLead.telefone?.replace(/@s\.whatsapp\.net$/, "") || ""
          if (emailInput) emailInput.value = editingLead.email || ""
          if (pontuacaoInput) pontuacaoInput.value = editingLead.pontuacao_lead?.toString() || "0"

          // Definir se tem agendamento
          setHasSchedule(!!editingLead.data_agendamento)
          if (editingLead.data_agendamento && dataAgendamentoInput) {
            const dataFormatada = new Date(editingLead.data_agendamento).toISOString().slice(0, 16)
            dataAgendamentoInput.value = dataFormatada
          }
        }
      }, 100)
    } else if (open && !editingLead) {
      // Limpar formulário para novo lead
      setHasSchedule(false)
      setTimeout(() => {
        const form = document.getElementById("lead-form") as HTMLFormElement
        if (form) {
          form.reset()
        }
      }, 100)
    }
  }, [open, editingLead])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    try {
      console.log(`${isEditing ? "✏️" : "➕"} ${isEditing ? "Editando" : "Criando"} lead...`)

      const data: any = {
        nomewpp: formData.get("nome") as string,
        telefone: formData.get("telefone") as string,
        email: (formData.get("email") as string) || null,
        origem_lead: (formData.get("origem") as string) || null,
        etapa_funil: (formData.get("etapa") as string) || null,
        status_atendimento: (formData.get("status") as string) || "Em andamento",
        pontuacao_lead: Number.parseInt(formData.get("pontuacao") as string) || 0,
        canal: (formData.get("canal") as string) || null,
        agendamento: hasSchedule,
        data_agendamento: hasSchedule ? (formData.get("dataAgendamento") as string) || null : null,
        resumo_atendimento: (formData.get("resumo") as string) || null,
        tempo_primeira_resposta_segundos: 0,
        total_mensagens_bot: 0,
        total_mensagens_usuario: 0,
      }

      // Format phone number
      let phone = data.telefone.replace(/\D/g, "")
      if (phone.length === 11 && !phone.startsWith("55")) {
        phone = "55" + phone
      }
      data.telefone = phone + "@s.whatsapp.net"

      let success = false
      const lastError: Error | null = null

      if (isEditing) {
        // Usar o endpoint correto para edição
        const payload = {
          id: editingLead!.id,
          ...data,
          updated_at: new Date().toISOString(),
        }

        console.log("📤 Payload para edição:", payload)

        const response = await fetch("https://n8n.billzap.com.br/webhook/editar-lead-dash", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        })

        console.log(`📥 Response status (edição): ${response.status}`)

        if (!response.ok) {
          const errorText = await response.text()
          console.error("❌ Erro na edição:", errorText)
          throw new Error(`HTTP ${response.status}: ${errorText}`)
        }

        success = true
      } else {
        // Para criação, usar endpoint original
        const payload = {
          ...data,
          created_at: new Date().toISOString(),
        }

        console.log("📤 Payload para criação:", payload)

        const response = await fetch("https://n8n.billzap.com.br/webhook/criar-lead-dash", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        })

        console.log(`📥 Response status (criação): ${response.status}`)

        if (!response.ok) {
          const errorText = await response.text()
          console.error("❌ Erro na criação:", errorText)
          throw new Error(`HTTP ${response.status}: ${errorText}`)
        }

        success = true
      }

      if (success) {
        console.log(`✅ Lead ${isEditing ? "editado" : "criado"} com sucesso`)

        toast({
          title: `Lead ${isEditing ? "editado" : "criado"}`,
          description: `Lead "${data.nomewpp}" foi ${isEditing ? "editado" : "criado"} com sucesso!`,
        })

        onOpenChange(false)

        // Aguardar um pouco antes de atualizar
        setTimeout(() => {
          console.log("🔄 Atualizando lista de leads...")
          onSuccess()
        }, 1500)

        // Reset form after successful submission
        setTimeout(() => {
          const form = document.getElementById("lead-form") as HTMLFormElement
          if (form) {
            form.reset()
          }
          setHasSchedule(false)
        }, 100)
      }
    } catch (error) {
      console.error(`❌ Erro detalhado ao ${isEditing ? "editar" : "criar"} lead:`, error)

      let errorMessage = `Erro ao ${isEditing ? "editar" : "criar"} lead`

      if (error instanceof Error) {
        if (error.message.includes("Failed to fetch")) {
          errorMessage = "Erro de conexão com o servidor. Verifique sua internet e tente novamente."
        } else if (error.message.includes("NetworkError")) {
          errorMessage = "Erro de rede. Verifique sua conexão."
        } else if (error.message.includes("CORS")) {
          errorMessage = "Erro de permissão. Contate o suporte técnico."
        } else if (error.message.includes("HTTP")) {
          errorMessage = `Erro do servidor: ${error.message}`
        } else {
          errorMessage = error.message
        }
      }

      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? `Editar Lead: ${editingLead?.nomewpp}` : "Adicionar Novo Lead"}</DialogTitle>
        </DialogHeader>

        <form id="lead-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome *</Label>
              <Input
                id="nome"
                name="nome"
                placeholder="Nome do lead"
                defaultValue={isEditing ? editingLead?.nomewpp : ""}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone">Telefone *</Label>
              <Input
                id="telefone"
                name="telefone"
                placeholder="(11) 99999-9999"
                defaultValue={isEditing ? editingLead?.telefone?.replace(/@s\.whatsapp\.net$/, "") : ""}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="email@exemplo.com"
                defaultValue={isEditing ? editingLead?.email : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="origem">Origem do Lead</Label>
              <Select name="origem" defaultValue={isEditing ? editingLead?.origem_lead : ""}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a origem" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                  <SelectItem value="Instagram">Instagram</SelectItem>
                  <SelectItem value="Facebook">Facebook</SelectItem>
                  <SelectItem value="Site">Site</SelectItem>
                  <SelectItem value="Indicação">Indicação</SelectItem>
                  <SelectItem value="Google Ads">Google Ads</SelectItem>
                  <SelectItem value="Outros">Outros</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="etapa">Etapa do Funil</Label>
              <Select name="etapa" defaultValue={isEditing ? editingLead?.etapa_funil : ""}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a etapa" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Novo Lead">Novo Lead</SelectItem>
                  <SelectItem value="Contato Inicial">Contato Inicial</SelectItem>
                  <SelectItem value="Qualificação">Qualificação</SelectItem>
                  <SelectItem value="Proposta">Proposta</SelectItem>
                  <SelectItem value="Negociação">Negociação</SelectItem>
                  <SelectItem value="Fechamento">Fechamento</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status do Atendimento</Label>
              <Select name="status" defaultValue={isEditing ? editingLead?.status_atendimento : "Em andamento"}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Em andamento">Em andamento</SelectItem>
                  <SelectItem value="Qualificado">Qualificado</SelectItem>
                  <SelectItem value="Convertido">Convertido</SelectItem>
                  <SelectItem value="Perdido">Perdido</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pontuacao">Pontuação do Lead</Label>
              <Input
                id="pontuacao"
                name="pontuacao"
                type="number"
                min="0"
                max="100"
                placeholder="0-100"
                defaultValue={isEditing ? editingLead?.pontuacao_lead : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="canal">Canal</Label>
              <Select name="canal">
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o canal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                  <SelectItem value="Telefone">Telefone</SelectItem>
                  <SelectItem value="Email">Email</SelectItem>
                  <SelectItem value="Presencial">Presencial</SelectItem>
                  <SelectItem value="Chat Online">Chat Online</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="agendamento"
              checked={hasSchedule}
              onCheckedChange={(checked) => setHasSchedule(checked as boolean)}
            />
            <Label htmlFor="agendamento">Possui agendamento</Label>
          </div>

          {hasSchedule && (
            <div className="space-y-2">
              <Label htmlFor="dataAgendamento">Data e Hora do Agendamento</Label>
              <Input
                id="dataAgendamento"
                name="dataAgendamento"
                type="datetime-local"
                defaultValue={
                  isEditing && editingLead?.data_agendamento
                    ? new Date(editingLead.data_agendamento).toISOString().slice(0, 16)
                    : ""
                }
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="resumo">Resumo do Atendimento</Label>
            <Textarea id="resumo" name="resumo" placeholder="Descreva o atendimento realizado..." rows={3} />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (isEditing ? "Salvando..." : "Criando...") : isEditing ? "Salvar Alterações" : "Criar Lead"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
