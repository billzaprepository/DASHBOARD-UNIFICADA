"use client"

import React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ChevronDown, ChevronRight, BarChart3 } from "lucide-react"

interface DisparoData {
  id?: number
  instancias?: string
  status_envio?: string | boolean
  data_envio?: string
  numero_destinatario?: string
  mensagem?: string
}

interface ReportsTableProps {
  disparos: DisparoData[]
  periodo: string
  loading: boolean
}

export function ReportsTable({ disparos, periodo, loading }: ReportsTableProps) {
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set())

  const formatarData = (dataISO: string) => {
    const d = new Date(dataISO + "T00:00:00")
    return d.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" })
  }

  const obterIntervaloDias = (periodoSelecionado: string) => {
    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)
    let inicio: Date

    switch (periodoSelecionado) {
      case "dia":
        inicio = new Date(hoje)
        break
      case "semana":
        inicio = new Date(hoje)
        inicio.setDate(hoje.getDate() - 6)
        break
      case "mes":
        inicio = new Date(hoje)
        inicio.setDate(hoje.getDate() - 29)
        break
      case "ano":
        inicio = new Date(hoje)
        inicio.setDate(hoje.getDate() - 364)
        break
      default:
        inicio = new Date(hoje)
        break
    }

    const fim = new Date(hoje)
    const datas = []
    const current = new Date(inicio)

    while (current <= fim) {
      datas.push(current.toISOString().substring(0, 10))
      current.setDate(current.getDate() + 1)
    }

    return datas
  }

  const toggleDay = (day: string) => {
    const newExpanded = new Set(expandedDays)
    if (newExpanded.has(day)) {
      newExpanded.delete(day)
    } else {
      newExpanded.add(day)
    }
    setExpandedDays(newExpanded)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
            <span>Carregando dados...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Agrupar dados por dia e instância
  const diasPeriodo = obterIntervaloDias(periodo)
  const agrupadosPorData: Record<string, Record<string, number>> = {}

  diasPeriodo.forEach((dia) => {
    agrupadosPorData[dia] = {}
  })

  disparos.forEach((item) => {
    const dia = item.data_envio ? item.data_envio.substring(0, 10) : "Sem Data"
    const instancia = item.instancias || "Instância Desconhecida"

    if (!agrupadosPorData[dia]) agrupadosPorData[dia] = {}
    agrupadosPorData[dia][instancia] = (agrupadosPorData[dia][instancia] || 0) + 1
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4" />
          Relatório Detalhado por Data e Instância
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Instância</TableHead>
                <TableHead className="text-right">Total Enviadas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {diasPeriodo.map((dia) => {
                const instanciasDoDia = agrupadosPorData[dia]
                const instancias = Object.keys(instanciasDoDia)
                const totalDia = instancias.reduce((acc, r) => acc + instanciasDoDia[r], 0)
                const isExpanded = expandedDays.has(dia)

                return (
                  <React.Fragment key={dia}>
                    {/* Linha do dia */}
                    <TableRow
                      className="bg-green-50 hover:bg-green-100 cursor-pointer font-medium"
                      onClick={() => toggleDay(dia)}
                    >
                      <TableCell className="flex items-center gap-2">
                        {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        <strong>{formatarData(dia)}</strong>
                      </TableCell>
                      <TableCell>
                        <span className="text-muted-foreground">Total do dia</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <strong>{totalDia}</strong>
                      </TableCell>
                    </TableRow>

                    {/* Linhas das instâncias (expandidas) */}
                    {isExpanded &&
                      (instancias.length === 0 ? (
                        <TableRow>
                          <TableCell></TableCell>
                          <TableCell colSpan={2} className="text-muted-foreground italic text-center">
                            Nenhuma mensagem enviada
                          </TableCell>
                        </TableRow>
                      ) : (
                        instancias.map((instancia) => (
                          <TableRow key={`${dia}-${instancia}`} className="bg-gray-50">
                            <TableCell></TableCell>
                            <TableCell className="pl-8">{instancia}</TableCell>
                            <TableCell className="text-right">{instanciasDoDia[instancia]}</TableCell>
                          </TableRow>
                        ))
                      ))}
                  </React.Fragment>
                )
              })}

              {diasPeriodo.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground">
                    Nenhum dado encontrado para o período selecionado
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
