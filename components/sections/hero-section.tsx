"use client";

import { motion } from "framer-motion";
import { getPersonalInfo, getSocialLinks } from "@/lib/config";
import { ArrowDown } from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import * as Icons from "lucide-react";
import Image from "next/image";
import { CodeTypingCard } from "@/components/code-typing-card";
import { MouseTilt } from "@/components/mouse-tilt";
import { cn } from "@/lib/utils";
import { assetPath } from "@/lib/asset-path";
import { LucideIcon } from "lucide-react";

export function HeroSection() {
  const personalInfo = getPersonalInfo();
  const socials = getSocialLinks();

  const scrollToAbout = () => {
    const aboutSection = document.getElementById("about");
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 pb-12">
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-8 text-center lg:text-left order-2 lg:order-1"
          >
            <motion.div variants={item}>
              <Image
                src={assetPath("/images/logo-horizontal.jpg")}
                alt={`${personalInfo.brand} logo`}
                width={1600}
                height={800}
                className="h-20 md:h-28 w-auto mx-auto lg:mx-0 mb-6 object-contain rounded-md"
                priority
              />
              <h1 className="text-4xl md:text-6xl lg:text-6xl font-bold mb-6">
                <span className="inline-block">Olá, eu sou</span>
                {' '}
                <span className="inline-block text-primary">{personalInfo.name}</span>
              </h1>
            </motion.div>

            <motion.div variants={item}>
              <h2 className="text-2xl md:text-3xl font-medium text-chrome mb-8">
                {personalInfo.title}
              </h2>
            </motion.div>

            <motion.div variants={item}>
              <p className="text-lg md:text-xl max-w-2xl mx-auto lg:mx-0 mb-10">
                {personalInfo.bio}
              </p>
            </motion.div>

            <motion.div
              variants={item}
              className="flex flex-wrap gap-4 justify-center lg:justify-start"
            >
              <ButtonLink href="/#projects" icon={true}>
                Ver Meus Projetos
              </ButtonLink>
              <ButtonLink href="/#contact" variant="outline">
                Fale Comigo
              </ButtonLink>
            </motion.div>

            <motion.div variants={item}>
              <div className="flex gap-6 justify-center lg:justify-start mt-4">
                {socials.map((social) => {
                  // const IconComponent = Icons[social.icon as keyof typeof Icons];
                  const IconComponent = Icons[social.icon as keyof typeof Icons] as LucideIcon;
                  return (
                    <motion.a
                      key={social.platform}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.platform}
                      className={cn(
                        "h-10 w-10 flex items-center justify-center rounded-full",
                        "text-muted-foreground hover:text-primary transition-colors",
                        "border border-border hover:border-primary"
                      )}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      {IconComponent && <IconComponent className="h-5 w-5" />}
                    </motion.a>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="order-1 lg:order-2 flex justify-center lg:justify-end"
          >
            <div className="relative">
              <div className="w-72 sm:w-80 md:w-96 aspect-[4/5]">
                <MouseTilt className="relative w-full h-full rounded-2xl overflow-hidden">
                  <Image
                    src={assetPath("/images/profile.png")}
                    alt={personalInfo.name}
                    fill
                    className="object-cover"
                    priority
                  />
                </MouseTilt>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
                className="absolute -bottom-14 -right-3 sm:-bottom-16 sm:-right-4 md:-bottom-20 md:-right-5"
              >
                <CodeTypingCard />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      <motion.div
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 cursor-pointer"
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
        onClick={scrollToAbout}
      >
        <ArrowDown className="h-6 w-6 text-primary" />
      </motion.div>
    </section>
  );
}