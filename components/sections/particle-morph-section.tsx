"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getPersonalInfo, getThemeByName } from "@/lib/config";
import {
  generateCrystalPoints,
  generateHelixPoints,
  generateSpherePoints,
  generateTextPoints,
} from "@/lib/particle-shapes";

interface Segment {
  eyebrow: string;
  title: string;
  subtitle: string;
}

function buildSegments(brand: string): Segment[] {
  return [
    {
      eyebrow: brand,
      title: "Desenvolvedor Full Stack",
      subtitle: "Do front ao back, construindo produtos completos.",
    },
    {
      eyebrow: "Arquitetura",
      title: "Sistemas Multi-Tenant",
      subtitle: "Plataformas escaláveis para múltiplos negócios em uma só base.",
    },
    {
      eyebrow: "Stack",
      title: "React · Node.js · TypeScript",
      subtitle: "Código consistente do banco de dados à interface.",
    },
    {
      eyebrow: "Resultado",
      title: "Pronto Para Escalar",
      subtitle: "De lanchonetes a assistências técnicas, sistemas sob medida.",
    },
  ];
}

function smoothstep(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

function hash(i: number): number {
  const v = Math.sin(i * 12.9898) * 43758.5453;
  return v - Math.floor(v);
}

function createSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.6)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function buildColors(count: number, primary: THREE.Color, accent: THREE.Color): Float32Array {
  const colors = new Float32Array(count * 3);
  const white = new THREE.Color(1, 1, 1);

  for (let i = 0; i < count; i++) {
    const t = hash(i);
    const c = primary.clone();
    if (t > 0.88) {
      c.lerp(accent, 0.65);
    } else {
      c.lerp(white, t * 0.55);
    }
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  return colors;
}

export function ParticleMorphSection() {
  const personalInfo = getPersonalInfo();
  const segments = buildSegments(personalInfo.brand);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dotRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const theme = getThemeByName("dark");
    const primaryColor = new THREE.Color().setStyle(
      theme?.colors.primary ?? "hsl(212, 100%, 55%)"
    );
    const accentColor = new THREE.Color().setStyle(
      theme?.colors.secondary ?? "hsl(215, 15%, 55%)"
    );

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 1800 : 4200;

    const shapes = [
      generateTextPoints(personalInfo.brand.split("-")[0] || "GC", count),
      generateCrystalPoints(count),
      generateHelixPoints(count),
      generateSpherePoints(count),
    ];

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 7;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(shapes[0]);
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(buildColors(count, primaryColor, accentColor), 3)
    );

    const material = new THREE.PointsMaterial({
      size: isMobile ? 0.055 : 0.045,
      map: createSpriteTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      sizeAttenuation: true,
    });

    const group = new THREE.Group();
    const points = new THREE.Points(geometry, material);
    group.add(points);
    scene.add(group);

    const positionAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const positionArray = positionAttr.array as Float32Array;

    const resize = () => {
      const width = wrapper.clientWidth;
      const height = window.innerHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();

    const scrollState = { progress: 0 };
    const updateScroll = () => {
      const rect = wrapper.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      scrollState.progress =
        scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;
    };
    updateScroll();

    const mouse = { x: 0, y: 0 };
    const onMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("resize", updateScroll);
    window.addEventListener("mousemove", onMouseMove);

    let rafId = 0;
    const timer = new THREE.Timer();
    const segCount = shapes.length;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      timer.update();
      const elapsed = timer.getElapsed();
      const progress = scrollState.progress;

      const scaledProgress = progress * (segCount - 1);
      const segIndex = Math.min(segCount - 2, Math.floor(scaledProgress));
      const localT = smoothstep(scaledProgress - segIndex);

      const from = shapes[segIndex];
      const to = shapes[segIndex + 1];
      for (let i = 0; i < positionArray.length; i++) {
        positionArray[i] = from[i] + (to[i] - from[i]) * localT;
      }
      positionAttr.needsUpdate = true;

      group.rotation.y =
        elapsed * 0.06 + progress * Math.PI * 1.4 + mouse.x * 0.12;
      group.rotation.x = Math.sin(elapsed * 0.25) * 0.06 + mouse.y * 0.08;

      renderer.render(scene, camera);

      const segWidth = 1 / (segCount - 1);
      const halfWidth = segWidth * 0.6;
      captionRefs.current.forEach((el, i) => {
        if (!el) return;
        const center = i * segWidth;
        const dist = Math.abs(progress - center);
        const opacity = 1 - Math.min(1, dist / halfWidth);
        el.style.opacity = String(opacity);
        el.style.transform = `translateY(${(1 - opacity) * 16}px)`;
      });

      dotRefs.current.forEach((el, i) => {
        if (!el) return;
        const active = i <= Math.round(scaledProgress);
        el.style.opacity = active ? "1" : "0.3";
      });
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", resize);
      window.removeEventListener("resize", updateScroll);
      window.removeEventListener("mousemove", onMouseMove);
      geometry.dispose();
      material.dispose();
      material.map?.dispose();
      renderer.dispose();
    };
  }, [personalInfo.brand]);

  return (
    <section
      ref={wrapperRef}
      className="relative"
      style={{ height: `${segments.length * 100}vh` }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-background">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, hsl(var(--primary) / 0.18), transparent 60%)",
          }}
        />

        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 short:px-4">
          <div className="relative w-full max-w-2xl h-56 md:h-64 short:h-32">
            {segments.map((seg, i) => (
              <div
                key={seg.title}
                ref={(el) => {
                  captionRefs.current[i] = el;
                }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 short:gap-1 text-center"
                style={{ opacity: 0 }}
              >
                <span className="text-[36px] md:text-[42px] short:text-sm uppercase tracking-[0.3em] text-primary font-semibold">
                  {seg.eyebrow}
                </span>
                <h3 className="text-3xl md:text-5xl short:text-xl font-bold">{seg.title}</h3>
                <p className="text-base md:text-lg short:text-xs text-muted-foreground max-w-md">
                  {seg.subtitle}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden md:flex absolute right-8 top-1/2 -translate-y-1/2 flex-col gap-3">
          {segments.map((seg, i) => (
            <div
              key={seg.title}
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
              className="h-8 w-[3px] rounded-full bg-primary transition-opacity duration-300"
              style={{ opacity: 0.3 }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
