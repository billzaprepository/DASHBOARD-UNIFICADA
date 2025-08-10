"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import { Edit, Trash2, Globe, Copy } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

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

interface EndpointsTableProps {
  endpoints: Endpoint[]
  onEdit: (endpoint: Endpoint) => void
  onDelete: (endpointId: string) => void
  onToggleActive: (endpointId: string) => void
  loading: boolean
}

export function EndpointsTable({ endpoints, onEdit, onDelete, onToggleActive, loading }: EndpointsTableProps) {
  const { toast } = useToast()

  const getMethodBadge = (method: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      GET: "secondary",
      POST: "default",
      PUT: "outline",
      DELETE: "destructive",
      PATCH: "secondary",
    }

    const colors: Record<string, string> = {
      GET: "bg-blue-100 text-blue-800",
      POST: "bg-green-100 text-green-800",
      PUT: "bg-yellow-100 text-yellow-800",
      DELETE: "bg-red-100 text-red-800",
      PATCH: "bg-purple-100 text-purple-800",
    }

    return (
      <Badge variant={variants[method] || "secondary"} className={colors[method]}>
        {method}
      </Badge>
    )
  }

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      leads: "bg-blue-50 text-blue-700 border-blue-200",
      whatsapp: "bg-green-50 text-green-700 border-green-200",
      prompts: "bg-purple-50 text-purple-700 border-purple-200",
      reports: "bg-orange-50 text-orange-700 border-orange-200",
      emails: "bg-pink-50 text-pink-700 border-pink-200",
    }

    return (
      <Badge variant="outline" className={colors[category] || "bg-gray-50 text-gray-700 border-gray-200"}>
        {category}
      </Badge>
    )
  }

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        toast({
          title: "Copiado!",
          description: `${type} copiado para a área de transferência`,
        })
      })
      .catch(() => {
        toast({
          title: "Erro",
          description: "Não foi possível copiar para a área de transferência",
          variant: "destructive",
        })
      })
  }

  const formatDate = (dateString: string) => {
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

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
            <span>Carregando endpoints...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (endpoints.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Globe className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground mb-2">Nenhum endpoint encontrado</h3>
          <p className="text-muted-foreground text-center">Não há endpoints com os filtros aplicados</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lista de Endpoints ({endpoints.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>URL</TableHead>
                <TableHead>Método</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Criado em</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {endpoints.map((endpoint) => (
                <TableRow key={endpoint.id}>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium">{endpoint.name}</div>
                      {endpoint.description && (
                        <div className="text-sm text-muted-foreground max-w-xs truncate">{endpoint.description}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 max-w-xs">
                      <code className="bg-muted px-2 py-1 rounded text-xs truncate">{endpoint.url}</code>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(endpoint.url, "URL")}
                        className="h-6 w-6 p-0"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>{getMethodBadge(endpoint.method)}</TableCell>
                  <TableCell>{getCategoryBadge(endpoint.category)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch checked={endpoint.isActive} onCheckedChange={() => onToggleActive(endpoint.id)} />
                      <span className="text-sm">{endpoint.isActive ? "Ativo" : "Inativo"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(endpoint.created_at)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="outline" onClick={() => onEdit(endpoint)} title="Editar endpoint">
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onDelete(endpoint.id)}
                        title="Excluir endpoint"
                      >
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
