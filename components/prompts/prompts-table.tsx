"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Edit, Trash2, Eye, Brain } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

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

interface PromptsTableProps {
  prompts: Prompt[]
  onRefresh: () => void
  onEdit: (prompt: Prompt) => void
  loading: boolean
}

export function PromptsTable({ prompts, onRefresh, onEdit, loading }: PromptsTableProps) {
  const [viewingPrompt, setViewingPrompt] = useState<Prompt | null>(null)
  const { toast } = useToast()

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

  const getStatusBadge = (status?: string) => {
    if (!status) return <Badge variant="secondary">Sem status</Badge>

    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      ativo: "default",
      active: "default",
      inativo: "secondary",
      inactive: "secondary",
      rascunho: "outline",
      draft: "outline",
      arquivado: "destructive",
      archived: "destructive",
    }

    return <Badge variant={variants[status.toLowerCase()] || "secondary"}>{status}</Badge>
  }

  const getPriorityBadge = (priority?: string) => {
    if (!priority) return <Badge variant="outline">Normal</Badge>

    const variants: Record<
      string,
      { variant: "default" | "secondary" | "destructive" | "outline"; className?: string }
    > = {
      alta: { variant: "destructive" },
      high: { variant: "destructive" },
      média: { variant: "default" },
      medium: { variant: "default" },
      baixa: { variant: "secondary" },
      low: { variant: "secondary" },
    }

    const config = variants[priority.toLowerCase()] || { variant: "outline" }
    return (
      <Badge variant={config.variant} className={config.className}>
        {priority}
      </Badge>
    )
  }

  const handleDelete = async (promptId: number, promptTitle: string) => {
    if (!confirm(`Tem certeza que deseja excluir o prompt "${promptTitle}"?`)) return

    try {
      const response = await fetch("https://n8n.billzap.com.br/webhook/deletar-prompt", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: promptId }),
      })

      if (!response.ok) throw new Error("Erro ao excluir prompt")

      toast({
        title: "Prompt excluído",
        description: `Prompt "${promptTitle}" foi excluído com sucesso`,
      })

      onRefresh()
    } catch (error) {
      console.error("Erro ao excluir prompt:", error)
      toast({
        title: "Erro",
        description: "Erro ao excluir prompt",
        variant: "destructive",
      })
    }
  }

  const truncateText = (text: string, maxLength = 100) => {
    if (!text) return "-"
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
            <span>Carregando prompts...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (prompts.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Brain className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground mb-2">Nenhum prompt encontrado</h3>
          <p className="text-muted-foreground text-center">Não há prompts com os filtros aplicados</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Lista de Prompts ({prompts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Título</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Prioridade</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {prompts.map((prompt) => (
                  <TableRow key={prompt.id}>
                    <TableCell className="font-medium max-w-xs">
                      <div className="truncate" title={prompt.title}>
                        {prompt.title}
                      </div>
                    </TableCell>
                    <TableCell>
                      {prompt.category ? (
                        <Badge variant="outline">{prompt.category}</Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <div className="truncate" title={prompt.description}>
                        {truncateText(prompt.description || "", 50)}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(prompt.status)}</TableCell>
                    <TableCell>{getPriorityBadge(prompt.priority)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(prompt.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setViewingPrompt(prompt)}
                          title="Visualizar prompt"
                        >
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => onEdit(prompt)} title="Editar prompt">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(prompt.id, prompt.title)}
                          title="Excluir prompt"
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

      {/* View Prompt Modal */}
      <Dialog open={!!viewingPrompt} onOpenChange={() => setViewingPrompt(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              {viewingPrompt?.title}
            </DialogTitle>
          </DialogHeader>

          {viewingPrompt && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Categoria</label>
                  <p className="mt-1">{viewingPrompt.category || "Não informada"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <div className="mt-1">{getStatusBadge(viewingPrompt.status)}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Prioridade</label>
                  <div className="mt-1">{getPriorityBadge(viewingPrompt.priority)}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Criado em</label>
                  <p className="mt-1">{formatDate(viewingPrompt.created_at)}</p>
                </div>
              </div>

              {viewingPrompt.description && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Descrição</label>
                  <p className="mt-1 text-sm">{viewingPrompt.description}</p>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-muted-foreground">Conteúdo do Prompt</label>
                <div className="mt-1 p-4 bg-muted rounded-lg">
                  <pre className="whitespace-pre-wrap text-sm font-mono">{viewingPrompt.conteudo}</pre>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setViewingPrompt(null)}>
                  Fechar
                </Button>
                <Button
                  onClick={() => {
                    onEdit(viewingPrompt)
                    setViewingPrompt(null)
                  }}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Editar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
