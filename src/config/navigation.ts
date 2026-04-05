import {
  LayoutDashboard,
  Dumbbell,
  UtensilsCrossed,
  Droplets,
  Trophy,
  Medal,
  ListTodo,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const mainNavItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Habits", href: "/habits", icon: Trophy },
  { label: "Todos", href: "/todos", icon: ListTodo },
  { label: "Gym", href: "/gym", icon: Dumbbell },
  { label: "Diet", href: "/diet", icon: UtensilsCrossed },
  { label: "Hydration", href: "/hydration", icon: Droplets },
  { label: "Leaderboard", href: "/leaderboard", icon: Medal },
  { label: "Achievements", href: "/achievements", icon: Medal },
  { label: "Settings", href: "/settings", icon: Settings },
];

export const mobileNavItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Gym", href: "/gym", icon: Dumbbell },
  { label: "Diet", href: "/diet", icon: UtensilsCrossed },
  { label: "Leaderboard", href: "/leaderboard", icon: Medal },
  { label: "Achievements", href: "/achievements", icon: Trophy },
];
