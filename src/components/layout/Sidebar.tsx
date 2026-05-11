"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  PenSquare,
  Trophy,
  BarChart3,
  Table2,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navItems = [
  { label: "Dashboard",   href: "/",          icon: LayoutDashboard, description: "Overview & stats" },
  { label: "Students",    href: "/students",   icon: Users,           description: "Registration & profiles" },
  { label: "Marks Entry", href: "/marks",      icon: PenSquare,       description: "Update marks" },
  { label: "Rankings",    href: "/rankings",   icon: Trophy,          description: "Leaderboard" },
  { label: "Analytics",   href: "/analytics",  icon: BarChart3,       description: "Charts & insights" },
  { label: "Results",     href: "/results",    icon: Table2,          description: "Full result table" },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ mobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const navContent = (showLabels: boolean) => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border min-h-[65px]">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shrink-0 shadow-glow">
          <GraduationCap className="w-5 h-5 text-white" />
        </div>
        <AnimatePresence>
          {showLabels && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden flex-1 min-w-0"
            >
              <p className="text-sm font-bold text-sidebar-foreground leading-tight">EduTrack</p>
              <p className="text-xs text-sidebar-foreground/40 leading-tight">Performance System</p>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Mobile close button */}
        {onMobileClose && (
          <button
            onClick={onMobileClose}
            className="md:hidden ml-auto flex items-center justify-center w-7 h-7 rounded-lg text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-hide">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link key={item.href} href={item.href} onClick={onMobileClose}>
              <motion.div
                whileHover={{ x: showLabels ? 2 : 0 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 group",
                  isActive
                    ? "bg-indigo-500/15 text-indigo-400"
                    : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 rounded-xl bg-indigo-500/10 border border-indigo-500/20"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}

                <div className={cn(
                  "relative flex items-center justify-center w-7 h-7 rounded-lg shrink-0 transition-colors",
                  isActive ? "text-indigo-400" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground"
                )}>
                  <Icon className="w-4 h-4" />
                </div>

                <AnimatePresence>
                  {showLabels && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="relative"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Tooltip when icon-only */}
                {!showLabels && (
                  <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-popover border border-border rounded-lg text-xs text-foreground whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-lg">
                    <p className="font-medium">{item.label}</p>
                    <p className="text-muted-foreground text-[11px]">{item.description}</p>
                  </div>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle — desktop only */}
      <div className="hidden md:block px-3 py-4 border-t border-sidebar-border">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center w-full h-9 rounded-xl text-sidebar-foreground/40 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-all duration-200"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <div className="flex items-center gap-2 w-full px-1">
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs">Collapse</span>
            </div>
          )}
        </button>
      </div>

      {/* Version badge */}
      {showLabels && (
        <div className="px-4 pb-4">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span className="text-xs text-indigo-400 font-medium">v1.0 | Academic Year 2026</span>
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* ── Desktop sidebar ─────────────────────────────────────── */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 240 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="hidden md:flex flex-col h-screen bg-sidebar border-r border-sidebar-border shrink-0 overflow-hidden"
      >
        {navContent(!collapsed)}
      </motion.aside>

      {/* ── Mobile drawer (slide from left) ─────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            key="mobile-sidebar"
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 left-0 z-50 flex flex-col w-64 bg-sidebar border-r border-sidebar-border md:hidden overflow-hidden"
          >
            {navContent(true)}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
