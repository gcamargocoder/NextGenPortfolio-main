"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

interface MouseTiltProps {
  children: ReactNode;
  className?: string;
}

export function MouseTilt({ children, className }: MouseTiltProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!supportsHover) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const xAxis = (rect.width / 2 - (e.clientX - rect.left)) / 20;
      const yAxis = (rect.height / 2 - (e.clientY - rect.top)) / 20;
      container.style.transition = "";
      container.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
    };

    const handleMouseLeave = () => {
      container.style.transition = "all 0.5s ease";
      container.style.transform = "rotateY(0deg) rotateX(0deg)";
    };

    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div className="w-full h-full" style={{ perspective: "1000px" }}>
      <div ref={ref} className={className} style={{ transformStyle: "preserve-3d" }}>
        {children}
      </div>
    </div>
  );
}
