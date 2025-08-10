"use client"

import { useState, useEffect } from "react"
import { LoginForm } from "@/components/auth/login-form"
import { AdminDashboard } from "@/components/admin/admin-dashboard"
import { ClientDashboard } from "@/components/client/client-dashboard"

interface User {
  id: string
  name: string
  email: string
  role: "admin" | "client"
  company: string
  permissions: string[]
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Verificar se há usuário logado no localStorage
    const savedUser = localStorage.getItem("billzap-user")
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser)
        setUser(parsedUser)
      } catch (error) {
        console.error("Erro ao carregar usuário:", error)
        localStorage.removeItem("billzap-user")
      }
    }
    setLoading(false)
  }, [])

  const handleLogin = (loggedUser: User) => {
    setUser(loggedUser)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
          <span>Carregando...</span>
        </div>
      </div>
    )
  }

  if (!user) {
    return <LoginForm onLogin={handleLogin} />
  }

  if (user.role === "admin") {
    return <AdminDashboard />
  }

  return <ClientDashboard user={user} />
}
