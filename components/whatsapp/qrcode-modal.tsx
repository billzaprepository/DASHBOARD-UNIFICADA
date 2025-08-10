"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface QRCodeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  instanceName: string
  onSuccess: () => void
}

export function QRCodeModal({ open, onOpenChange, instanceName, onSuccess }: QRCodeModalProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(20)
  const { toast } = useToast()

  const fetchQRCode = async () => {
    if (!instanceName) return

    setLoading(true)
    try {
      const response = await fetch("https://n8n.billzap.com.br/webhook/conectar-instancias-evoapi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: instanceName }),
      })

      if (!response.ok) throw new Error("Erro ao gerar QR Code")

      const contentType = response.headers.get("content-type")

      if (contentType && contentType.includes("application/json")) {
        const data = await response.json()

        if (data.qrCodeBase64) {
          setQrCodeUrl(`data:image/png;base64,${data.qrCodeBase64}`)
          setCountdown(20)
        } else if (data.connected || data.status === "connected") {
          toast({
            title: "Instância conectada",
            description: `Instância "${instanceName}" conectada com sucesso!`,
          })
          onOpenChange(false)
          onSuccess()
          return
        }
      } else {
        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        setQrCodeUrl(url)
        setCountdown(20)
      }

      toast({
        title: "QR Code atualizado",
        description: `QR Code para "${instanceName}" foi atualizado`,
      })
    } catch (error) {
      console.error("Erro ao gerar QR Code:", error)
      toast({
        title: "Erro",
        description: "Erro ao gerar QR Code",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const checkConnectionStatus = async () => {
    if (!instanceName) return false

    try {
      const response = await fetch("https://n8n.billzap.com.br/webhook/gerenciador-banco-dados")
      if (!response.ok) return false

      const data = await response.json()
      const instances = Array.isArray(data) ? data : [data]
      const instance = instances.find((i) => i.nome_instancia === instanceName)

      return instance?.status === "open"
    } catch {
      return false
    }
  }

  useEffect(() => {
    if (open && instanceName) {
      fetchQRCode()
    }
  }, [open, instanceName])

  useEffect(() => {
    if (!open) return

    const interval = setInterval(async () => {
      if (countdown > 0) {
        setCountdown(countdown - 1)
      } else {
        // Check if connected before fetching new QR
        const isConnected = await checkConnectionStatus()
        if (isConnected) {
          toast({
            title: "Instância conectada",
            description: `Instância "${instanceName}" conectada com sucesso!`,
          })
          onOpenChange(false)
          onSuccess()
        } else {
          fetchQRCode()
        }
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [open, countdown, instanceName])

  // Check connection status every 2 seconds
  useEffect(() => {
    if (!open) return

    const statusInterval = setInterval(async () => {
      const isConnected = await checkConnectionStatus()
      if (isConnected) {
        toast({
          title: "Instância conectada",
          description: `Instância "${instanceName}" conectada com sucesso!`,
        })
        onOpenChange(false)
        onSuccess()
      }
    }, 2000)

    return () => clearInterval(statusInterval)
  }, [open, instanceName])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>QR Code para Conexão: {instanceName}</DialogTitle>
        </DialogHeader>

        <div className="text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            Escaneie o QR Code abaixo com seu celular para conectar a instância.
          </p>

          {qrCodeUrl ? (
            <div className="flex justify-center">
              <img
                src={qrCodeUrl || "/placeholder.svg"}
                alt="QR Code"
                className="max-w-full h-auto border rounded-lg p-2 max-w-[300px]"
              />
            </div>
          ) : (
            <div className="flex justify-center items-center h-[300px] border rounded-lg">
              <div className="text-center">
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
                    <span>Gerando QR Code...</span>
                  </div>
                ) : (
                  <span className="text-muted-foreground">QR Code não disponível</span>
                )}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              O QR Code é válido por um tempo limitado. Ele será atualizado automaticamente.
            </p>
            {countdown > 0 && <p className="text-sm text-muted-foreground">Novo QR Code em: {countdown}s</p>}
            <p className="text-xs text-muted-foreground">
              ✅ Sistema verificando conexão automaticamente a cada 2 segundos
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
          <Button onClick={fetchQRCode} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Atualizar QR
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
