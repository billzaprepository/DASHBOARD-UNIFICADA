"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

interface CreateInstanceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function CreateInstanceModal({ open, onOpenChange, onSuccess }: CreateInstanceModalProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const instanceName = formData.get("instanceName") as string
    const phoneNumber = formData.get("phoneNumber") as string

    // Validation
    if (!instanceName || !phoneNumber) {
      toast({
        title: "Erro",
        description: "Todos os campos são obrigatórios",
        variant: "destructive",
      })
      setLoading(false)
      return
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(instanceName)) {
      toast({
        title: "Erro",
        description: "Nome da instância deve conter apenas letras, números, _ ou -",
        variant: "destructive",
      })
      setLoading(false)
      return
    }

    if (!/^[0-9]{10,15}$/.test(phoneNumber)) {
      toast({
        title: "Erro",
        description: "Número de telefone deve conter apenas números (10-15 dígitos)",
        variant: "destructive",
      })
      setLoading(false)
      return
    }

    try {
      const response = await fetch("https://n8n.billzap.com.br/webhook/criar-instancias-evoapi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome_instancia: instanceName,
          numero_telefone: phoneNumber,
        }),
      })

      if (!response.ok) throw new Error("Erro ao criar instância")

      toast({
        title: "Instância criada",
        description: `Instância "${instanceName}" criada com sucesso!`,
      })

      onOpenChange(false)
      onSuccess()

      // Reset form
      e.currentTarget.reset()
    } catch (error) {
      console.error("Erro ao criar instância:", error)
      toast({
        title: "Erro",
        description: "Erro ao criar instância",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Criar Nova Instância</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="instanceName">Nome da Instância *</Label>
            <Input
              id="instanceName"
              name="instanceName"
              placeholder="Ex: MinhaInstancia01"
              pattern="[a-zA-Z0-9_-]+"
              title="Apenas letras, números, _ e -"
              required
            />
            <p className="text-sm text-muted-foreground">Use apenas letras, números, underscore (_) ou hífen (-)</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Número de Telefone *</Label>
            <Input
              id="phoneNumber"
              name="phoneNumber"
              placeholder="Ex: 5562999887766"
              pattern="[0-9]{10,15}"
              title="Apenas números, entre 10 e 15 dígitos"
              required
            />
            <p className="text-sm text-muted-foreground">Número com código do país (apenas números)</p>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Criando..." : "Criar Instância"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
