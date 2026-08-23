"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getSkills, getThemeByName } from "@/lib/config";
import { Skill } from "@/config/types";

const CATEGORY_LABELS: Record<Skill["category"], string> = {
  frontend: "Frontend",
  backend: "Backend",
  devops: "DevOps",
  design: "Design",
  other: "Skill",
};

const SPACING = 5;
const VH_PER_SKILL = 38;
const BUFFER_VH = 110;
const FILLER_PER_SEGMENT = 3;

function smoothstep(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createGlassBlock(
  size: number,
  color: THREE.Color,
  opacity: number
): THREE.Group {
  const group = new THREE.Group();
  const geometry = new THREE.BoxGeometry(size, size, size);

  const material = new THREE.MeshPhongMaterial({
    color,
    transparent: true,
    opacity,
    shininess: 90,
    specular: 0xffffff,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  group.add(mesh);

  const edges = new THREE.EdgesGeometry(geometry);
  const edgeMaterial = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: Math.min(1, opacity + 0.55),
  });
  group.add(new THREE.LineSegments(edges, edgeMaterial));

  return group;
}

export function SkillsTunnelSection() {
  const skills = getSkills();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const railFillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas || skills.length === 0) return;

    const theme = getThemeByName("dark");
    const colors = theme?.colors ?? {
      primary: "hsl(212, 100%, 55%)",
      secondary: "hsl(215, 15%, 55%)",
      accent: "hsl(212, 90%, 45%)",
      background: "hsl(222, 25%, 5%)",
    };
    const bgColor = new THREE.Color().setStyle(colors.background);
    const categoryColor: Record<Skill["category"], THREE.Color> = {
      frontend: new THREE.Color().setStyle(colors.primary),
      backend: new THREE.Color().setStyle(colors.accent),
      devops: new THREE.Color().setStyle(colors.secondary),
      design: new THREE.Color().setStyle(colors.secondary),
      other: new THREE.Color().setStyle(colors.secondary),
    };

    const rng = mulberry32(1337);
    const isMobile = window.innerWidth < 768;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(bgColor, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(bgColor.getHex(), 4, isMobile ? 16 : 22);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    const startZ = SPACING * 0.8;
    const totalDepth = (skills.length + 1) * SPACING;
    camera.position.set(0, 0, startZ);

    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const travelLight = new THREE.PointLight(0xffffff, 1.4, 14, 2);
    scene.add(travelLight);

    const tunnel = new THREE.Group();
    scene.add(tunnel);

    interface Spinner {
      group: THREE.Group;
      speedX: number;
      speedY: number;
    }
    const spinners: Spinner[] = [];

    skills.forEach((skill, i) => {
      const z = -(i + 1) * SPACING;
      const x = (rng() - 0.5) * 2.6;
      const y = (rng() - 0.5) * 2.0;
      const color = categoryColor[skill.category] ?? categoryColor.other;
      const block = createGlassBlock(1.1, color, 0.22);
      block.position.set(x, y, z);
      tunnel.add(block);
      spinners.push({
        group: block,
        speedX: (rng() - 0.5) * 0.3,
        speedY: (rng() - 0.5) * 0.3,
      });
    });

    const fillerCount = skills.length * FILLER_PER_SEGMENT;
    for (let i = 0; i < fillerCount; i++) {
      const z = -rng() * totalDepth - SPACING * 0.3;
      const x = (rng() - 0.5) * 6.5;
      const y = (rng() - 0.5) * 5;
      const size = 0.25 + rng() * 0.45;
      const colorKeys = Object.keys(categoryColor) as Skill["category"][];
      const color = categoryColor[colorKeys[Math.floor(rng() * colorKeys.length)]];
      const block = createGlassBlock(size, color, 0.1);
      block.position.set(x, y, z);
      tunnel.add(block);
      spinners.push({
        group: block,
        speedX: (rng() - 0.5) * 0.5,
        speedY: (rng() - 0.5) * 0.5,
      });
    }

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
    const segWidth = skills.length > 1 ? 1 / (skills.length - 1) : 1;
    const halfWidth = segWidth * 0.55;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      timer.update();
      const dt = timer.getDelta();
      const progress = scrollState.progress;

      camera.position.z = startZ - progress * totalDepth;
      camera.position.x = mouse.x * 0.4;
      camera.position.y = mouse.y * 0.25;
      const lookTarget = new THREE.Vector3(
        mouse.x * 0.8,
        mouse.y * 0.5,
        camera.position.z - 10
      );
      camera.lookAt(lookTarget);

      travelLight.position.set(camera.position.x, camera.position.y, camera.position.z - 1);

      spinners.forEach(({ group, speedX, speedY }) => {
        group.rotation.x += dt * speedX;
        group.rotation.y += dt * speedY;
      });

      renderer.render(scene, camera);

      captionRefs.current.forEach((el, i) => {
        if (!el) return;
        const center = i * segWidth;
        const dist = Math.abs(progress - center);
        const opacity = 1 - Math.min(1, dist / halfWidth);
        el.style.opacity = String(opacity);
        el.style.transform = `translateY(${(1 - opacity) * 14}px)`;
      });

      if (railFillRef.current) {
        railFillRef.current.style.height = `${progress * 100}%`;
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", resize);
      window.removeEventListener("resize", updateScroll);
      window.removeEventListener("mousemove", onMouseMove);
      tunnel.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          const mat = obj.material;
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat.dispose();
        }
      });
      renderer.dispose();
    };
  }, [skills]);

  return (
    <section
      id="skills"
      ref={wrapperRef}
      className="relative"
      style={{ height: `${skills.length * VH_PER_SKILL + BUFFER_VH}vh` }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-background">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 short:px-4">
          <div className="relative w-full max-w-md h-40 md:h-48 short:h-24">
            {skills.map((skill, i) => (
              <div
                key={skill.name}
                ref={(el) => {
                  captionRefs.current[i] = el;
                }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-2 short:gap-0.5 text-center"
                style={{ opacity: 0 }}
              >
                <span className="text-[36px] md:text-[42px] short:text-sm uppercase tracking-[0.3em] text-primary font-semibold">
                  {CATEGORY_LABELS[skill.category]}
                </span>
                <h3 className="text-3xl md:text-5xl short:text-xl font-bold">{skill.name}</h3>
                <span className="text-base md:text-lg short:text-xs text-muted-foreground">
                  {skill.level}% de domínio
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute top-24 short:top-3 left-1/2 -translate-x-1/2 text-center px-4">
          <span className="text-[36px] md:text-[42px] short:text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Habilidades
          </span>
        </div>

        <div className="hidden md:block absolute right-8 top-1/2 -translate-y-1/2 h-40 short:h-24 w-[3px] rounded-full bg-border overflow-hidden">
          <div
            ref={railFillRef}
            className="w-full bg-primary rounded-full transition-[height] duration-150 ease-out"
            style={{ height: "0%" }}
          />
        </div>
      </div>
    </section>
  );
}
