"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

interface Prompt {
  id: number
  title: string
  category?: string
  description?: string
  conteudo: string
  status?: string
  priority?: string
  created_at: string
  updated_at?: string
}

interface PromptsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  editingPrompt?: Prompt | null
}

export function PromptsModal({ open, onOpenChange, onSuccess, editingPrompt }: PromptsModalProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
    conteudo: "",
    status: "ativo",
    priority: "média",
  })
  const { toast } = useToast()

  const isEditing = !!editingPrompt

  useEffect(() => {
    if (editingPrompt) {
      setFormData({
        title: editingPrompt.title || "",
        category: editingPrompt.category || "",
        description: editingPrompt.description || "",
        conteudo: editingPrompt.conteudo || "",
        status: editingPrompt.status || "ativo",
        priority: editingPrompt.priority || "média",
      })
    } else {
      setFormData({
        title: "",
        category: "",
        description: "",
        conteudo: "",
        status: "ativo",
        priority: "média",
      })
    }
  }, [editingPrompt, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = isEditing
        ? "https://n8n.billzap.com.br/webhook/editar-prompt"
        : "https://n8n.billzap.com.br/webhook/criar-prompt"

      const method = isEditing ? "PATCH" : "POST"

      const payload = isEditing ? { id: editingPrompt!.id, ...formData } : formData

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!response.ok) throw new Error(`Erro ao ${isEditing ? "atualizar" : "criar"} prompt`)

      toast({
        title: `Prompt ${isEditing ? "atualizado" : "criado"}`,
        description: `Prompt "${formData.title}" foi ${isEditing ? "atualizado" : "criado"} com sucesso!`,
      })

      onOpenChange(false)
      onSuccess()
    } catch (error) {
      console.error(`Erro ao ${isEditing ? "atualizar" : "criar"} prompt:`, error)
      toast({
        title: "Erro",
        description: `Erro ao ${isEditing ? "atualizar" : "criar"} prompt`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Prompt" : "Novo Prompt"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="Digite o título do prompt"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoria</Label>
              <Input
                id="category"
                value={formData.category}
                onChange={(e) => handleInputChange("category", e.target.value)}
                placeholder="Ex: Atendimento, Vendas, Suporte"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ativo">Ativo</SelectItem>
                  <SelectItem value="inativo">Inativo</SelectItem>
                  <SelectItem value="rascunho">Rascunho</SelectItem>
                  <SelectItem value="arquivado">Arquivado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Prioridade</Label>
              <Select value={formData.priority} onValueChange={(value) => handleInputChange("priority", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="alta">Alta</SelectItem>
                  <SelectItem value="média">Média</SelectItem>
                  <SelectItem value="baixa">Baixa</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Descreva o propósito e uso deste prompt"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="conteudo">Conteúdo do Prompt *</Label>
            <Textarea
              id="conteudo"
              value={formData.conteudo}
              onChange={(e) => handleInputChange("conteudo", e.target.value)}
              placeholder="Digite o conteúdo completo do prompt aqui..."
              rows={10}
              required
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Este é o conteúdo que será usado pelo agente de IA. Seja específico e claro nas instruções.
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading
                ? isEditing
                  ? "Atualizando..."
                  : "Criando..."
                : isEditing
                  ? "Atualizar Prompt"
                  : "Criar Prompt"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
