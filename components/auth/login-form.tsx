"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MessageSquare, Eye, EyeOff } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface LoginFormProps {
  onLogin: (user: any) => void
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loginType, setLoginType] = useState<"admin" | "client">("client")
  const { toast } = useToast()

  // Usuários de demonstração
  const demoUsers = {
    admin: {
      email: "admin@billzap.com",
      password: "admin123",
      user: {
        id: "admin-1",
        name: "Administrador",
        email: "admin@billzap.com",
        role: "admin",
        company: "BillZap",
        avatar: null,
        permissions: ["all"],
        created_at: new Date().toISOString(),
      },
    },
    clients: [
      {
        email: "cliente1@empresa.com",
        password: "cliente123",
        user: {
          id: "client-1",
          name: "João Silva",
          email: "cliente1@empresa.com",
          role: "client",
          company: "Empresa ABC",
          avatar: null,
          permissions: ["leads", "whatsapp", "reports"],
          created_at: new Date().toISOString(),
        },
      },
      {
        email: "cliente2@loja.com",
        password: "cliente123",
        user: {
          id: "client-2",
          name: "Maria Santos",
          email: "cliente2@loja.com",
          role: "client",
          company: "Loja XYZ",
          avatar: null,
          permissions: ["leads", "prompts", "emails"],
          created_at: new Date().toISOString(),
        },
      },
    ],
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    try {
      // Simular delay de autenticação
      await new Promise((resolve) => setTimeout(resolve, 1000))

      let authenticatedUser = null

      // Verificar admin
      if (loginType === "admin" && email === demoUsers.admin.email && password === demoUsers.admin.password) {
        authenticatedUser = demoUsers.admin.user
      }

      // Verificar clientes
      if (loginType === "client") {
        const client = demoUsers.clients.find((c) => c.email === email && c.password === password)
        if (client) {
          authenticatedUser = client.user
        }
      }

      if (authenticatedUser) {
        // Salvar no localStorage
        localStorage.setItem("billzap-user", JSON.stringify(authenticatedUser))

        toast({
          title: "Login realizado com sucesso!",
          description: `Bem-vindo, ${authenticatedUser.name}`,
        })

        onLogin(authenticatedUser)
      } else {
        throw new Error("Credenciais inválidas")
      }
    } catch (error) {
      console.error("Erro no login:", error)
      toast({
        title: "Erro no login",
        description: "Email ou senha incorretos",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <MessageSquare className="h-6 w-6" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">BillZap SaaS</CardTitle>
          <CardDescription>Faça login para acessar sua conta</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="loginType">Tipo de Acesso</Label>
              <Select value={loginType} onValueChange={(value: "admin" | "client") => setLoginType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="client">Cliente</SelectItem>
                  <SelectItem value="admin">Administrador</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="seu@email.com" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Sua senha"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </form>

          {/* Credenciais de demonstração */}
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <h4 className="text-sm font-medium mb-2">Credenciais de Demonstração:</h4>
            <div className="space-y-2 text-xs">
              <div>
                <strong>Admin:</strong>
                <br />
                Email: admin@billzap.com
                <br />
                Senha: admin123
              </div>
              <div>
                <strong>Cliente 1:</strong>
                <br />
                Email: cliente1@empresa.com
                <br />
                Senha: cliente123
              </div>
              <div>
                <strong>Cliente 2:</strong>
                <br />
                Email: cliente2@loja.com
                <br />
                Senha: cliente123
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
