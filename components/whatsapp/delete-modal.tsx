"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface DeleteModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  instanceName: string
  onSuccess: () => void
}

export function DeleteModal({ open, onOpenChange, instanceName, onSuccess }: DeleteModalProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleDelete = async () => {
    if (!instanceName) return

    setLoading(true)
    try {
      const response = await fetch("https://n8n.billzap.com.br/webhook/deletar-instancias-evoapi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: instanceName }),
      })

      if (!response.ok) throw new Error("Erro ao excluir instância")

      toast({
        title: "Instância excluída",
        description: `Instância "${instanceName}" foi excluída com sucesso`,
      })

      onOpenChange(false)
      onSuccess()
    } catch (error) {
      console.error("Erro ao excluir instância:", error)
      toast({
        title: "Erro",
        description: "Erro ao excluir instância",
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
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Confirmar Exclusão
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p>
            Tem certeza que deseja excluir a instância "<strong>{instanceName}</strong>"?
          </p>
          <p className="text-sm text-red-600">
            ⚠️ Esta ação não pode ser desfeita e todos os dados da instância serão perdidos permanentemente.
          </p>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={loading}>
            {loading ? "Excluindo..." : "Excluir Instância"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
