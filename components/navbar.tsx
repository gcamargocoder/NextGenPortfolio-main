"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";
import { getPersonalInfo } from "@/lib/config";
import { assetPath } from "@/lib/asset-path";

interface NavItem {
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Sobre", href: "/#about" },
  { label: "Habilidades", href: "/#skills" },
  { label: "Projetos", href: "/#projects" },
  { label: "Experiência", href: "/#experience" },
  { label: "Contato", href: "/#contact" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const personalInfo = getPersonalInfo();

  const navRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [glow, setGlow] = useState({ left: 0, width: 0, opacity: 0 });

  const focusGlow = (index: number | null) => {
    const navEl = navRef.current;
    const itemEl = index !== null ? itemRefs.current[index] : null;

    if (!navEl || !itemEl) {
      setGlow((prev) => ({ ...prev, opacity: 0 }));
      return;
    }

    const navRect = navEl.getBoundingClientRect();
    const itemRect = itemEl.getBoundingClientRect();

    setGlow({
      left: itemRect.left - navRect.left,
      width: itemRect.width,
      opacity: 1,
    });
  };

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 50);
  });

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);
  
  return (
    <>
    <motion.header
      className={cn(
        "fixed top-0 w-full z-50 backdrop-blur-sm transition-all duration-300",
        scrolled ? "bg-background/80 border-b border-border" : "bg-transparent"
      )}
    >
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2" onClick={closeMenu}>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-2"
          >
            <Image
              src={assetPath("/images/logo-horizontal.jpg")}
              alt={`${personalInfo.brand} logo`}
              width={1600}
              height={800}
              className="h-9 md:h-10 w-auto object-contain rounded-sm"
              priority
            />
          </motion.span>
        </Link>
        
        <div className="flex items-center gap-2">
          {/* Desktop Navigation */}
          <nav
            ref={navRef}
            onMouseLeave={() => focusGlow(null)}
            className="hidden md:flex items-center gap-1 relative rounded-full border border-primary/10 bg-background/60 backdrop-blur-md px-2 py-1.5 shadow-[0_8px_30px_-12px_hsl(var(--primary)/0.45)]"
          >
            {/* soft ambient glow floating under the pill */}
            <div className="pointer-events-none absolute inset-x-6 -bottom-2 h-3 rounded-full bg-primary/25 blur-md -z-10" />

            {/* glowing highlight that slides to the hovered item */}
            <motion.span
              className="pointer-events-none absolute inset-y-1.5 rounded-full"
              animate={{ left: glow.left, width: glow.width, opacity: glow.opacity }}
              transition={{ type: "spring", stiffness: 350, damping: 28, opacity: { duration: 0.15 } }}
              style={{
                boxShadow:
                  "0 0 0 1.5px hsl(var(--primary)/0.9), 0 0 16px 3px hsl(var(--primary)/0.55), 0 0 36px 10px hsl(var(--primary)/0.3)",
              }}
            />

            {navItems.map((item, i) => (
              <motion.div
                key={item.label}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                onMouseEnter={() => focusGlow(i)}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className="relative"
              >
                <Button
                  variant="ghost"
                  asChild
                  className="text-base font-medium rounded-full px-4 hover:bg-transparent"
                >
                  <Link href={item.href} onClick={closeMenu}>
                    {item.label}
                  </Link>
                </Button>
              </motion.div>
            ))}
          </nav>

          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="block md:hidden"
            onClick={toggleMenu}
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>
    </motion.header>

    {/* Mobile Navigation Menu */}
    {isOpen && (
      <motion.div
        className="fixed inset-0 z-40 backdrop-blur-xl bg-background/95 flex flex-col pt-20 pb-6 px-4 md:hidden"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.2 }}
      >
        <nav className="flex flex-col gap-2">
          {navItems.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * i }}
            >
              <Button
                variant="ghost"
                asChild
                className="w-full justify-start text-lg py-6"
                onClick={closeMenu}
              >
                <Link href={item.href}>{item.label}</Link>
              </Button>
            </motion.div>
          ))}
        </nav>
        <div className="mt-auto"></div>
      </motion.div>
    )}
    </>
  );
}