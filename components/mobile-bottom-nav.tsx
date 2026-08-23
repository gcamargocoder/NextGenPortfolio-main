"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Home, User, Code2, FolderKanban, Briefcase, Mail } from "lucide-react";

interface MobileNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: MobileNavItem[] = [
  { label: "Início", href: "/", icon: Home },
  { label: "Sobre", href: "/#about", icon: User },
  { label: "Skills", href: "/#skills", icon: Code2 },
  { label: "Projetos", href: "/#projects", icon: FolderKanban },
  { label: "Experiência", href: "/#experience", icon: Briefcase },
  { label: "Contato", href: "/#contact", icon: Mail },
];

export function MobileBottomNav() {
  const [active, setActive] = useState(0);
  const navRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [glow, setGlow] = useState({ left: 0, width: 0, opacity: 0 });

  const moveGlow = (index: number) => {
    const navEl = navRef.current;
    const itemEl = itemRefs.current[index];
    if (!navEl || !itemEl) return;

    const navRect = navEl.getBoundingClientRect();
    const itemRect = itemEl.getBoundingClientRect();

    setGlow({
      left: itemRect.left - navRect.left,
      width: itemRect.width,
      opacity: 1,
    });
  };

  useEffect(() => {
    moveGlow(active);
  }, [active]);

  useEffect(() => {
    const handleResize = () => moveGlow(active);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const handleClick = (index: number) => {
    setActive(index);
    moveGlow(index);
  };

  return (
    <nav
      ref={navRef}
      className="fixed inset-x-3 bottom-3 z-50 flex items-center justify-between rounded-full border border-primary/10 bg-background/80 backdrop-blur-md px-1 shadow-[0_8px_30px_-12px_hsl(var(--primary)/0.45)] md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {/* soft ambient glow floating under the pill, same as desktop */}
      <div className="pointer-events-none absolute inset-x-6 -bottom-2 h-3 rounded-full bg-primary/25 blur-md -z-10" />

      {/* glowing highlight that slides to the active item */}
      <motion.span
        className="pointer-events-none absolute inset-y-1 rounded-full"
        animate={{ left: glow.left, width: glow.width, opacity: glow.opacity }}
        transition={{ type: "spring", stiffness: 350, damping: 28, opacity: { duration: 0.15 } }}
        style={{
          boxShadow:
            "0 0 0 1.5px hsl(var(--primary)/0.9), 0 0 16px 3px hsl(var(--primary)/0.55), 0 0 36px 10px hsl(var(--primary)/0.3)",
        }}
      />

      {navItems.map((item, i) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.label}
            href={item.href}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            onClick={() => handleClick(i)}
            className={cn(
              "relative z-10 flex flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[10px] font-medium leading-none transition-colors",
              active === i ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
