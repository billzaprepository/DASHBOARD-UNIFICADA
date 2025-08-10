"use client"

import { LeadsDashboard } from "./leads/leads-dashboard"
import { WhatsAppDashboard } from "./whatsapp/whatsapp-dashboard"
import { PromptsDashboard } from "./prompts/prompts-dashboard"
import { ReportsDashboard } from "./reports/reports-dashboard"
import { EmailsDashboard } from "./emails/emails-dashboard"
import { ConfigDashboard } from "./config/config-dashboard"

interface DashboardContentProps {
  activeModule: string
}

export function DashboardContent({ activeModule }: DashboardContentProps) {
  console.log("Active module:", activeModule) // Para debug

  switch (activeModule) {
    case "leads":
      return <LeadsDashboard />
    case "whatsapp":
      return <WhatsAppDashboard />
    case "prompts":
      return <PromptsDashboard />
    case "reports":
      return <ReportsDashboard />
    case "emails":
      return <EmailsDashboard />
    case "config":
      return <ConfigDashboard />
    default:
      console.log("Fallback to leads dashboard")
      return <LeadsDashboard />
  }
}
