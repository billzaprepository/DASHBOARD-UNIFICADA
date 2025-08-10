"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Plus, Trash2 } from "lucide-react"

interface Endpoint {
  id: string
  name: string
  url: string
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH"
  category: string
  description?: string
  isActive: boolean
  headers?: Record<string, string>
  created_at: string
  updated_at?: string
}

interface EndpointModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (endpoint: Omit<Endpoint, "id" | "created_at">) => void
  editingEndpoint?: Endpoint | null
}

export function EndpointModal({ open, onOpenChange, onSave, editingEndpoint }: EndpointModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    url: "",
    method: "GET" as const,
    category: "",
    description: "",
    isActive: true,
    headers: {} as Record<string, string>,
  })

  const [newHeaderKey, setNewHeaderKey] = useState("")
  const [newHeaderValue, setNewHeaderValue] = useState("")

  const isEditing = !!editingEndpoint

  useEffect(() => {
    if (editingEndpoint) {
      setFormData({
        name: editingEndpoint.name,
        url: editingEndpoint.url,
        method: editingEndpoint.method,
        category: editingEndpoint.category,
        description: editingEndpoint.description || "",
        isActive: editingEndpoint.isActive,
        headers: editingEndpoint.headers || {},
      })
    } else {
      setFormData({
        name: "",
        url: "",
        method: "GET",
        category: "",
        description: "",
        isActive: true,
        headers: {},
      })
    }
  }, [editingEndpoint, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const addHeader = () => {
    if (newHeaderKey && newHeaderValue) {
      setFormData((prev) => ({
        ...prev,
        headers: { ...prev.headers, [newHeaderKey]: newHeaderValue },
      }))
      setNewHeaderKey("")
      setNewHeaderValue("")
    }
  }

  const removeHeader = (key: string) => {
    setFormData((prev) => {
      const newHeaders = { ...prev.headers }
      delete newHeaders[key]
      return { ...prev, headers: newHeaders }
    })
  }

  const categories = [
    { value: "leads", label: "Leads" },
    { value: "whatsapp", label: "WhatsApp" },
    { value: "prompts", label: "Prompts IA" },
    { value: "reports", label: "Relatórios" },
    { value: "emails", label: "Emails" },
    { value: "config", label: "Configuração" },
    { value: "auth", label: "Autenticação" },
    { value: "other", label: "Outros" },
  ]

  const methods = [
    { value: "GET", label: "GET", color: "bg-blue-100 text-blue-800" },
    { value: "POST", label: "POST", color: "bg-green-100 text-green-800" },
    { value: "PUT", label: "PUT", color: "bg-yellow-100 text-yellow-800" },
    { value: "DELETE", label: "DELETE", color: "bg-red-100 text-red-800" },
    { value: "PATCH", label: "PATCH", color: "bg-purple-100 text-purple-800" },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? `Editar Endpoint: ${editingEndpoint?.name}` : "Novo Endpoint"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do Endpoint *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Ex: Consultar Leads"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoria *</Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="url">URL do Endpoint *</Label>
            <Input
              id="url"
              value={formData.url}
              onChange={(e) => handleInputChange("url", e.target.value)}
              placeholder="https://n8n.billzap.com.br/webhook/..."
              required
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="method">Método HTTP *</Label>
              <Select value={formData.method} onValueChange={(value) => handleInputChange("method", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {methods.map((method) => (
                    <SelectItem key={method.value} value={method.value}>
                      <div className="flex items-center gap-2">
                        <Badge className={method.color}>{method.label}</Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="isActive">Status</Label>
              <div className="flex items-center space-x-2 pt-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => handleInputChange("isActive", checked)}
                />
                <Label htmlFor="isActive" className="text-sm">
                  {formData.isActive ? "Ativo" : "Inativo"}
                </Label>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Descreva o propósito deste endpoint..."
              rows={3}
            />
          </div>

          {/* Headers Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Headers HTTP</Label>
              <Badge variant="outline">{Object.keys(formData.headers).length} headers</Badge>
            </div>

            {/* Existing Headers */}
            {Object.entries(formData.headers).length > 0 && (
              <div className="space-y-2">
                {Object.entries(formData.headers).map(([key, value]) => (
                  <div key={key} className="flex items-center gap-2 p-2 bg-muted rounded">
                    <code className="text-sm flex-1">
                      {key}: {value}
                    </code>
                    <Button type="button" size="sm" variant="ghost" onClick={() => removeHeader(key)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Add New Header */}
            <div className="grid gap-2 md:grid-cols-3">
              <Input placeholder="Header name" value={newHeaderKey} onChange={(e) => setNewHeaderKey(e.target.value)} />
              <Input
                placeholder="Header value"
                value={newHeaderValue}
                onChange={(e) => setNewHeaderValue(e.target.value)}
              />
              <Button type="button" onClick={addHeader} disabled={!newHeaderKey || !newHeaderValue} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Adicionar
              </Button>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">{isEditing ? "Salvar Alterações" : "Criar Endpoint"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
