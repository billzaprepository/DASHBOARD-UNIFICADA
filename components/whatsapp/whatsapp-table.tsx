"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MessageSquare, Phone, Settings, Trash2 } from "lucide-react"

interface Instance {
  id: number
  nome_instancia: string
  numero_telefone: string
  status: "open" | "close" | "connecting" | "qrcode"
}

interface WhatsAppTableProps {
  instances: Instance[]
  loading: boolean
  onManage: (instanceName: string, status: string) => void
  onDelete: (instanceName: string) => void
}

export function WhatsAppTable({ instances, loading, onManage, onDelete }: WhatsAppTableProps) {
  const formatPhoneNumber = (phone: string) => {
    if (!phone || phone === "" || phone === "Não informado" || !/^\d+$/.test(phone)) {
      return phone || "Não informado"
    }
    if (phone.length === 13 && phone.startsWith("55")) {
      return `+${phone.slice(0, 2)} (${phone.slice(2, 4)}) ${phone.slice(4, 9)}-${phone.slice(9)}`
    }
    return phone
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      open: { variant: "default" as const, label: "Aberta", className: "bg-green-100 text-green-800" },
      close: { variant: "destructive" as const, label: "Fechada", className: "bg-red-100 text-red-800" },
      connecting: { variant: "secondary" as const, label: "Conectando", className: "bg-yellow-100 text-yellow-800" },
      qrcode: { variant: "outline" as const, label: "QR Code", className: "bg-gray-100 text-gray-800" },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.close

    return (
      <Badge variant={config.variant} className={config.className}>
        <div className="flex items-center gap-1">
          <div
            className={`w-2 h-2 rounded-full ${
              status === "open"
                ? "bg-green-500"
                : status === "close"
                  ? "bg-red-500"
                  : status === "connecting"
                    ? "bg-yellow-500"
                    : "bg-gray-500"
            }`}
          />
          {config.label}
        </div>
      </Badge>
    )
  }

  const getActionText = (status: string) => {
    const actions = {
      open: "🔌 Desconectar",
      close: "🔌 Conectar",
      connecting: "⏳ Aguardar",
      qrcode: "📱 Ver QR",
    }
    return actions[status as keyof typeof actions] || "⚙️ Gerenciar"
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
            <span>Carregando instâncias...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (instances.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground mb-2">Nenhuma instância encontrada</h3>
          <p className="text-muted-foreground text-center">Não há instâncias com os filtros aplicados</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lista de Instâncias ({instances.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome da Instância</TableHead>
                <TableHead>Número de Telefone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {instances.map((instance) => (
                <TableRow key={instance.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{instance.nome_instancia}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <code className="bg-muted px-2 py-1 rounded text-sm">
                        {formatPhoneNumber(instance.numero_telefone)}
                      </code>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(instance.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onManage(instance.nome_instancia, instance.status)}
                      >
                        <Settings className="h-3 w-3 mr-1" />
                        {getActionText(instance.status)}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => onDelete(instance.nome_instancia)}>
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
