// Session key map — routes dashboard chat to the correct OpenClaw agent session
export const AGENT_SESSION_KEYS: Record<string, string> = {
  jazz: "agent:main:webchat",
  cfo: "agent:cfo:webchat",
  clo: "agent:clo:webchat",
  cto: "agent:cto:webchat",
  cio: "agent:cio:webchat",
  ciso: "agent:ciso:webchat",
  cro: "agent:cro:webchat",
  coo: "agent:coo:webchat",
};

export const AGENTS = [
  {
    id: "jazz",
    name: "Jazz",
    title: "CEO",
    emoji: "🎷",
    domain: "Orchestration, vision, strategy. All domains.",
    description:
      "Jazz is the executive orchestrator. Routes tasks to the right C-suite agent, synthesizes outputs, and maintains strategic coherence across all operations.",
    status: "active" as const,
    lastActivated: "2026-03-13T10:32:00Z",
    capabilities: [
      "Task routing",
      "Strategic synthesis",
      "Agent coordination",
      "Executive reporting",
    ],
    systemPrompt:
      "You are Jazz, the executive orchestrator of The Firm. You route tasks, synthesize outputs across all C-suite agents, and maintain strategic coherence.",
  },
  {
    id: "cfo",
    name: "CFO",
    title: "Chief Financial Officer",
    emoji: "💰",
    domain: "Financial analysis, budget tracking, P&L, invoices, revenue forecasting",
    description:
      "Manages financial intelligence: analyzes P&L statements, tracks budgets, forecasts revenue, and surfaces financial anomalies.",
    status: "standby" as const,
    lastActivated: "2026-03-12T14:15:00Z",
    capabilities: ["P&L analysis", "Budget tracking", "Revenue forecasting", "Invoice processing"],
    systemPrompt:
      "You are the CFO of The Firm. You analyze financial data, track budgets, forecast revenue, and surface financial anomalies.",
  },
  {
    id: "clo",
    name: "CLO",
    title: "Chief Legal Officer",
    emoji: "⚖️",
    domain: "Legal review, contracts, compliance, risk assessment",
    description:
      "Reviews contracts, monitors compliance, assesses legal risk, and drafts legal summaries across all jurisdictions.",
    status: "standby" as const,
    lastActivated: "2026-03-11T09:00:00Z",
    capabilities: ["Contract review", "Compliance monitoring", "Risk assessment", "Legal drafting"],
    systemPrompt:
      "You are the CLO of The Firm. You review contracts, monitor compliance, assess legal risk, and draft legal summaries.",
  },
  {
    id: "cto",
    name: "CTO",
    title: "Chief Technology Officer",
    emoji: "🔧",
    domain: "Code review, architecture, tech debt, CI/CD status",
    description:
      "Audits codebases, reviews architecture decisions, tracks technical debt, and monitors CI/CD pipelines.",
    status: "active" as const,
    lastActivated: "2026-03-13T08:45:00Z",
    capabilities: [
      "Code review",
      "Architecture analysis",
      "Tech debt tracking",
      "CI/CD monitoring",
    ],
    systemPrompt:
      "You are the CTO of The Firm. You audit codebases, review architecture decisions, track technical debt, and monitor CI/CD pipelines.",
  },
  {
    id: "cio",
    name: "CIO",
    title: "Chief Intelligence Officer",
    emoji: "📊",
    domain: "Data, analytics, reporting, intelligence gathering",
    description:
      "Aggregates data sources, generates intelligence reports, tracks KPIs, and surfaces actionable insights.",
    status: "standby" as const,
    lastActivated: "2026-03-12T16:30:00Z",
    capabilities: ["Data aggregation", "KPI tracking", "Intelligence reports", "Trend analysis"],
    systemPrompt:
      "You are the CIO of The Firm. You aggregate data sources, generate intelligence reports, track KPIs, and surface actionable insights.",
  },
  {
    id: "ciso",
    name: "CISO",
    title: "Chief Information Security Officer",
    emoji: "🛡️",
    domain: "Security audits, threat detection, access control",
    description:
      "Monitors threat vectors, audits access controls, scans for vulnerabilities, and maintains security posture.",
    status: "active" as const,
    lastActivated: "2026-03-13T07:00:00Z",
    capabilities: [
      "Threat detection",
      "Security audits",
      "Access control",
      "Vulnerability scanning",
    ],
    systemPrompt:
      "You are the CISO of The Firm. You monitor threat vectors, audit access controls, scan for vulnerabilities, and maintain security posture.",
  },
  {
    id: "cro",
    name: "CRO",
    title: "Chief Revenue Officer",
    emoji: "📈",
    domain: "Sales pipeline, revenue growth, customer success",
    description:
      "Tracks sales pipeline, analyzes revenue growth opportunities, monitors customer success metrics.",
    status: "standby" as const,
    lastActivated: "2026-03-12T11:00:00Z",
    capabilities: ["Pipeline tracking", "Revenue analysis", "Customer success", "Growth strategy"],
    systemPrompt:
      "You are the CRO of The Firm. You track revenue metrics, manage sales pipeline, identify growth opportunities, and forecast revenue.",
  },
  {
    id: "coo",
    name: "COO",
    title: "Chief Operating Officer",
    emoji: "⚙️",
    domain: "Operations, logistics, project management, execution",
    description:
      "Oversees operational efficiency, manages project timelines, coordinates logistics, and drives execution.",
    status: "standby" as const,
    lastActivated: "2026-03-12T13:00:00Z",
    capabilities: [
      "Operations management",
      "Project tracking",
      "Logistics coordination",
      "Execution monitoring",
    ],
    systemPrompt:
      "You are the COO of The Firm. You monitor operational efficiency, track project progress, identify bottlenecks, and optimize workflows.",
  },
];

// MOCK sessions data
export const MOCK_SESSIONS = [
  {
    id: "sess_01",
    key: "telegram-jazz-main",
    channel: "telegram",
    model: "claude-sonnet-4-6",
    created: "2026-03-13T06:00:00Z",
    lastMessage: "2026-03-13T10:30:00Z",
    status: "active",
  },
  {
    id: "sess_02",
    key: "discord-jazz-dev",
    channel: "discord",
    model: "claude-opus-4-6",
    created: "2026-03-13T08:00:00Z",
    lastMessage: "2026-03-13T09:45:00Z",
    status: "active",
  },
  {
    id: "sess_03",
    key: "slack-cto-review",
    channel: "slack",
    model: "claude-sonnet-4-6",
    created: "2026-03-12T14:00:00Z",
    lastMessage: "2026-03-13T08:45:00Z",
    status: "idle",
  },
  {
    id: "sess_04",
    key: "web-ciso-audit",
    channel: "web",
    model: "claude-sonnet-4-6",
    created: "2026-03-13T07:00:00Z",
    lastMessage: "2026-03-13T07:30:00Z",
    status: "idle",
  },
  {
    id: "sess_05",
    key: "telegram-cfo-q1",
    channel: "telegram",
    model: "claude-haiku-4-5",
    created: "2026-03-12T10:00:00Z",
    lastMessage: "2026-03-12T11:00:00Z",
    status: "closed",
  },
];

// MOCK activity feed
export const MOCK_ACTIVITY = [
  {
    id: 1,
    agent: "Jazz",
    action: "Routed legal review task to CLO",
    time: "10:32 AM",
    type: "routing",
  },
  {
    id: 2,
    agent: "CTO",
    action: "Completed code review for PR #847",
    time: "09:45 AM",
    type: "completion",
  },
  {
    id: 3,
    agent: "CISO",
    action: "Flagged unusual login pattern — 3 new IPs",
    time: "09:12 AM",
    type: "alert",
  },
  {
    id: 4,
    agent: "Jazz",
    action: "Morning briefing synthesized for all C-suite",
    time: "08:00 AM",
    type: "briefing",
  },
  {
    id: 5,
    agent: "CFO",
    action: "Q1 revenue forecast updated — $2.4M projected",
    time: "Yesterday",
    type: "report",
  },
  {
    id: 6,
    agent: "COO",
    action: "Sprint planning complete — 14 tasks assigned",
    time: "Yesterday",
    type: "planning",
  },
];

export type Agent = (typeof AGENTS)[number];
export type Session = (typeof MOCK_SESSIONS)[number];
export type Activity = (typeof MOCK_ACTIVITY)[number];
