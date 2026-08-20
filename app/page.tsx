import { HeroSection } from '@/components/sections/hero-section';
import { ParticleMorphSection } from '@/components/sections/particle-morph-section';
import { AboutSection } from '@/components/sections/about-section';
import { SkillsTunnelSection } from '@/components/sections/skills-tunnel-section';
import { ProjectsSection } from '@/components/sections/projects-section';
import { ExperienceSection } from '@/components/sections/experience-section';
import { ContactSection } from '@/components/sections/contact-section';

export default function Home() {
  return (
    <>
      <HeroSection />
      <ParticleMorphSection />
      <AboutSection />
      <SkillsTunnelSection />
      <ProjectsSection />
      <ExperienceSection />
      <ContactSection />
    </>
  );
}