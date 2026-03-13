import { TrendingUp, Scale, Cpu, BarChart3, ShieldCheck, DollarSign, Cog } from "lucide-react";

// Jazz uses emoji rendered as text — see JazzNode component
export const JAZZ_EMOJI = "🎷";

export const AGENT_ICONS: Record<string, { icon: React.ElementType; color: string }> = {
  jazz: { icon: Cog, color: "#C0C0C0" }, // fallback, overridden in render
  cfo: { icon: DollarSign, color: "#4ADE80" }, // green
  clo: { icon: Scale, color: "#A78BFA" }, // purple
  cto: { icon: Cpu, color: "#38BDF8" }, // blue
  cio: { icon: BarChart3, color: "#FB923C" }, // orange
  ciso: { icon: ShieldCheck, color: "#F87171" }, // red
  cro: { icon: TrendingUp, color: "#34D399" }, // emerald
  coo: { icon: Cog, color: "#94A3B8" }, // slate
};
