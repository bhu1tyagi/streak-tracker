"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, ChevronsLeft, ChevronsRight, ArrowLeftRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { mainNavItems } from "@/config/navigation";
import { levelFromXP } from "@/lib/xp";
import type { Profile } from "@/types/database";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const COLLAPSED_KEY = "streak-tracker-sidebar-collapsed";

interface SidebarProps {
  profile: Profile;
}

export function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(COLLAPSED_KEY);
    if (stored !== null) {
      setCollapsed(stored === "true");
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(COLLAPSED_KEY, String(next));
      return next;
    });
  }

  const { level } = levelFromXP(profile.total_xp);

  return (
    <TooltipProvider>
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 64 : 256 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className="relative flex h-full flex-col border-r bg-sidebar"
      >
        {/* Logo */}
        <div className="flex h-14 items-center gap-2 border-b px-4">
          <Flame className="size-6 shrink-0 text-primary" />
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden whitespace-nowrap text-lg font-bold"
              >
                StreakTracker
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 py-2">
          <nav className="flex flex-col gap-1 px-2">
            {mainNavItems.map((item) => {
              const isActive =
                pathname === item.href ||
                pathname.startsWith(item.href + "/");

              const linkContent = (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    collapsed && "justify-center px-0",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className="size-5 shrink-0" />
                  <AnimatePresence initial={false}>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden whitespace-nowrap"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              );

              if (collapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger render={<div />}>
                      {linkContent}
                    </TooltipTrigger>
                    <TooltipContent side="right">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return linkContent;
            })}
          </nav>
        </ScrollArea>

        {/* Collapse toggle */}
        <div className="flex justify-end border-t px-2 py-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronsRight className="size-4" />
            ) : (
              <ChevronsLeft className="size-4" />
            )}
          </Button>
        </div>

        {/* User profile */}
        <div className="border-t px-3 py-3">
          <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
            <div
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-lg"
              style={{ backgroundColor: profile.avatar_color }}
            >
              {profile.avatar_emoji}
            </div>
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex min-w-0 flex-1 flex-col overflow-hidden"
                >
                  <span className="truncate text-sm font-medium">
                    {profile.display_name}
                  </span>
                  <Badge variant="secondary" className="w-fit text-[10px]">
                    Lv. {level}
                  </Badge>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Switch Profile */}
          <AnimatePresence initial={false}>
            {!collapsed ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Link href="/">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2 w-full justify-start gap-2 text-muted-foreground"
                  >
                    <ArrowLeftRight className="size-4" />
                    Switch Profile
                  </Button>
                </Link>
              </motion.div>
            ) : (
              <Tooltip>
                <TooltipTrigger render={<div />}>
                  <Link href="/" className="mt-2 flex justify-center">
                    <Button variant="ghost" size="icon-sm">
                      <ArrowLeftRight className="size-4" />
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right">Switch Profile</TooltipContent>
              </Tooltip>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>
    </TooltipProvider>
  );
}
