import {
  Activity, BarChart3, Blocks, BookOpen, Briefcase, Building2, CandlestickChart, ClipboardCheck, Coins, Cpu, CreditCard, Database, Factory, FileText, FlaskConical, Gavel, GitBranch, GraduationCap, HandCoins, History, Home, Landmark, LayoutDashboard, LayoutGrid, Library, LifeBuoy, Lock, Map, MessagesSquare, Network, Plug, Rocket, Scale, Server, Share2, ShieldAlert, ShieldCheck, Siren, TrendingUp, Umbrella, Users, Waypoints, Circle, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Activity, BarChart3, Blocks, BookOpen, Briefcase, Building2, CandlestickChart, ClipboardCheck, Coins, Cpu, CreditCard, Database, Factory, FileText, FlaskConical, Gavel, GitBranch, GraduationCap, HandCoins, History, Home, Landmark, LayoutDashboard, LayoutGrid, Library, LifeBuoy, Lock, Map, MessagesSquare, Network, Plug, Rocket, Scale, Server, Share2, ShieldAlert, ShieldCheck, Siren, TrendingUp, Umbrella, Users, Waypoints,
};

export function Icon({ name, size = 16, className }: { name: string; size?: number; className?: string }) {
  const C = ICONS[name] ?? Circle;
  return <C size={size} className={className} aria-hidden />;
}
