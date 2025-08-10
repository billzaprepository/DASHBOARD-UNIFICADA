"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tag, FileText, TrendingUp, Clock } from "lucide-react"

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

interface CategoriesViewProps {
  prompts: Prompt[]
}

export function CategoriesView({ prompts }: CategoriesViewProps) {
  // Group prompts by category
  const categories = prompts.reduce(
    (acc, prompt) => {
      const category = prompt.category || "Sem categoria"
      if (!acc[category]) {
        acc[category] = []
      }
      acc[category].push(prompt)
      return acc
    },
    {} as Record<string, Prompt[]>,
  )

  const categoryStats = Object.entries(categories)
    .map(([category, categoryPrompts]) => {
      const activeCount = categoryPrompts.filter((p) => p.status === "ativo" || p.status === "active").length
      const highPriorityCount = categoryPrompts.filter((p) => p.priority === "alta" || p.priority === "high").length
      const recentCount = categoryPrompts.filter((p) => {
        const createdDate = new Date(p.created_at)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
        return createdDate > thirtyDaysAgo
      }).length

      return {
        category,
        total: categoryPrompts.length,
        active: activeCount,
        highPriority: highPriorityCount,
        recent: recentCount,
        activePercentage: categoryPrompts.length > 0 ? (activeCount / categoryPrompts.length) * 100 : 0,
        prompts: categoryPrompts.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
      }
    })
    .sort((a, b) => b.total - a.total)

  const totalPrompts = prompts.length
  const totalCategories = Object.keys(categories).length

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Categorias</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCategories}</div>
            <p className="text-xs text-muted-foreground">categorias diferentes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prompts Categorizados</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {prompts.filter((p) => p.category && p.category.trim() !== "").length}
            </div>
            <p className="text-xs text-muted-foreground">
              {totalPrompts > 0
                ? `${((prompts.filter((p) => p.category && p.category.trim() !== "").length / totalPrompts) * 100).toFixed(1)}% do total`
                : "0% do total"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categoria Mais Usada</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categoryStats.length > 0 ? categoryStats[0].total : 0}</div>
            <p className="text-xs text-muted-foreground">
              {categoryStats.length > 0 ? categoryStats[0].category : "Nenhuma"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Categories List */}
      <div className="space-y-4">
        {categoryStats.map((stat) => (
          <Card key={stat.category}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  {stat.category}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{stat.total} prompts</Badge>
                  <Badge variant={stat.active > 0 ? "default" : "secondary"}>{stat.active} ativos</Badge>
                  {stat.highPriority > 0 && <Badge variant="destructive">{stat.highPriority} alta prioridade</Badge>}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Prompts Ativos</span>
                  <span>{stat.activePercentage.toFixed(1)}%</span>
                </div>
                <Progress value={stat.activePercentage} className="h-2" />
              </div>

              {/* Recent Prompts */}
              <div>
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Prompts Recentes ({stat.recent} nos últimos 30 dias)
                </h4>
                <div className="space-y-2">
                  {stat.prompts.slice(0, 3).map((prompt) => (
                    <div key={prompt.id} className="flex items-start justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="space-y-1">
                        <p className="font-medium text-sm">{prompt.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {prompt.description
                            ? prompt.description.length > 100
                              ? prompt.description.substring(0, 100) + "..."
                              : prompt.description
                            : "Sem descrição"}
                        </p>
                        <div className="flex items-center gap-2">
                          {prompt.status && (
                            <Badge
                              variant={
                                prompt.status === "ativo" || prompt.status === "active" ? "default" : "secondary"
                              }
                              className="text-xs"
                            >
                              {prompt.status}
                            </Badge>
                          )}
                          {prompt.priority && (
                            <Badge
                              variant={
                                prompt.priority === "alta" || prompt.priority === "high"
                                  ? "destructive"
                                  : prompt.priority === "média" || prompt.priority === "medium"
                                    ? "default"
                                    : "secondary"
                              }
                              className="text-xs"
                            >
                              {prompt.priority}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(prompt.created_at).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                  ))}
                  {stat.prompts.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">Nenhum prompt nesta categoria</p>
                  )}
                  {stat.prompts.length > 3 && (
                    <p className="text-xs text-muted-foreground text-center">
                      ... e mais {stat.prompts.length - 3} prompts
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {categoryStats.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Tag className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">Nenhuma categoria encontrada</h3>
              <p className="text-muted-foreground text-center">
                Crie prompts e organize-os em categorias para uma melhor gestão
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
