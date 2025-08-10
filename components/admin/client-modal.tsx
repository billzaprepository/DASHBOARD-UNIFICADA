"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"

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

interface ClientModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (client: Omit<Client, "id" | "created_at">) => void
  editingClient?: Client | null
}

const availablePermissions = [
  { id: "leads", label: "Gestão de Leads" },
  { id: "whatsapp", label: "Dashboard WhatsApp" },
  { id: "prompts", label: "Gestão de Prompts IA" },
  { id: "reports", label: "Relatórios de Disparos" },
  { id: "emails", label: "Dashboard de Emails" },
  { id: "config", label: "Configurações" },
]

export function ClientModal({ open, onOpenChange, onSave, editingClient }: ClientModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    role: "client",
    permissions: [] as string[],
    status: "active" as "active" | "inactive" | "suspended",
    subscription_plan: "basic" as "basic" | "pro" | "enterprise",
    usage_stats: {
      leads: 0,
      whatsapp_messages: 0,
      prompts: 0,
      emails: 0,
    },
  })

  const isEditing = !!editingClient

  useEffect(() => {
    if (editingClient) {
      setFormData({
        name: editingClient.name,
        email: editingClient.email,
        company: editingClient.company,
        role: editingClient.role,
        permissions: editingClient.permissions,
        status: editingClient.status,
        subscription_plan: editingClient.subscription_plan,
        usage_stats: editingClient.usage_stats,
      })
    } else {
      setFormData({
        name: "",
        email: "",
        company: "",
        role: "client",
        permissions: [],
        status: "active",
        subscription_plan: "basic",
        usage_stats: {
          leads: 0,
          whatsapp_messages: 0,
          prompts: 0,
          emails: 0,
        },
      })
    }
  }, [editingClient, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      permissions: checked ? [...prev.permissions, permissionId] : prev.permissions.filter((p) => p !== permissionId),
    }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? `Editar Cliente: ${editingClient?.name}` : "Novo Cliente"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Nome do cliente"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="email@empresa.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company">Empresa *</Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => handleInputChange("company", e.target.value)}
                placeholder="Nome da empresa"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="subscription_plan">Plano de Assinatura</Label>
              <Select
                value={formData.subscription_plan}
                onValueChange={(value) => handleInputChange("subscription_plan", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">Básico</SelectItem>
                  <SelectItem value="pro">Pro</SelectItem>
                  <SelectItem value="enterprise">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="inactive">Inativo</SelectItem>
                  <SelectItem value="suspended">Suspenso</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            <Label>Permissões de Acesso</Label>
            <div className="grid gap-3 md:grid-cols-2">
              {availablePermissions.map((permission) => (
                <div key={permission.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={permission.id}
                    checked={formData.permissions.includes(permission.id)}
                    onCheckedChange={(checked) => handlePermissionChange(permission.id, checked as boolean)}
                  />
                  <Label htmlFor={permission.id} className="text-sm">
                    {permission.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {isEditing && (
            <div className="space-y-4">
              <Label>Estatísticas de Uso (Somente Leitura)</Label>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Leads Gerenciados</Label>
                  <Input value={formData.usage_stats.leads} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Mensagens WhatsApp</Label>
                  <Input value={formData.usage_stats.whatsapp_messages} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Prompts Criados</Label>
                  <Input value={formData.usage_stats.prompts} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Emails Enviados</Label>
                  <Input value={formData.usage_stats.emails} disabled />
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">{isEditing ? "Salvar Alterações" : "Criar Cliente"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
