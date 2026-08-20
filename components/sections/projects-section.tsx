"use client";

import { useState } from "react";
import { SectionContainer } from "@/components/section-container";
import { SectionHeading } from "@/components/section-heading";
import { getProjects } from "@/lib/config";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Github, ExternalLink, ArrowRight } from "lucide-react";
import Image from "next/image";
import { Project } from "@/config/types";
import { cn } from "@/lib/utils";
import { assetPath } from "@/lib/asset-path";

export function ProjectsSection() {
  const allProjects = getProjects();
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Get unique tags from all projects
  const allTags = Array.from(
    new Set(allProjects.flatMap(project => project.tags))
  ).sort();

  // Filter projects based on selected tag
  const filteredProjects = selectedTag
    ? allProjects.filter(project => project.tags.includes(selectedTag))
    : allProjects;

  return (
    <SectionContainer id="projects">
      <SectionHeading
        title="Meus Projetos"
        subtitle="Alguns dos sistemas SaaS que desenvolvi para diferentes segmentos de negócio, do front-end ao back-end."
      />

      <motion.div
        className="flex flex-wrap gap-2 justify-center mb-12"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true, margin: "-100px" }}
      >
        <Button
          variant={selectedTag === null ? "default" : "outline"}
          className={cn(
            "rounded-full",
            selectedTag !== null && "border-primary/30 text-primary hover:bg-primary/10 hover:border-primary hover:text-primary"
          )}
          onClick={() => setSelectedTag(null)}
        >
          Todos
        </Button>
        {allTags.map((tag) => (
          <Button
            key={tag}
            variant={selectedTag === tag ? "default" : "outline"}
            className={cn(
              "rounded-full",
              selectedTag !== tag && "border-primary/30 text-primary hover:bg-primary/10 hover:border-primary hover:text-primary"
            )}
            onClick={() => setSelectedTag(tag)}
          >
            {tag}
          </Button>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
<AnimatePresence>
  {filteredProjects.map((project, index) => (
    <motion.div
      key={project.id}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, transition: { duration: 0.2, delay: 0 } }}
      exit={{ opacity: 0, y: 50 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true, margin: "-100px" }}
      layout
    >
      <ProjectCard
        project={project}
        onSelect={() => setSelectedProject(project)}
      />
    </motion.div>
  ))}
</AnimatePresence>
      </div>

      <ProjectDialog
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </SectionContainer>
  );
}

interface ProjectCardProps {
  project: Project;
  onSelect: () => void;
}

function ProjectCard({ project, onSelect }: ProjectCardProps) {
  return (
    <Card className="group overflow-hidden flex flex-col card-interactive">
      <div className="relative h-48 overflow-hidden">
        <Image
          src={assetPath(project.imageUrl)}
          alt={project.title}
          fill
          style={{ objectFit: "cover" }}
          className="transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <CardHeader>
        <CardTitle>{project.title}</CardTitle>
      </CardHeader>

      <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-in-out">
        <div className="overflow-hidden opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-in-out">
          <CardContent className="pt-0">
            <CardDescription className="mb-4">{project.description}</CardDescription>
            <div className="flex flex-wrap gap-2">
              {project.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
              {project.tags.length > 3 && (
                <Badge variant="outline">+{project.tags.length - 3}</Badge>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10" onClick={onSelect}>
                  Saiba Mais <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </DialogTrigger>
            </Dialog>

            <div className="flex gap-2">
              {project.githubUrl && (
                <Button variant="outline" size="icon" className="hover:border-primary hover:text-primary hover:bg-primary/10" asChild>
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub Repository">
                    <Github className="h-4 w-4" />
                  </a>
                </Button>
              )}
              {project.liveUrl && (
                <Button variant="outline" size="icon" className="hover:border-primary hover:text-primary hover:bg-primary/10" asChild>
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label="Live Demo">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              )}
            </div>
          </CardFooter>
        </div>
      </div>
    </Card>
  );
}

interface ProjectDialogProps {
  project: Project | null;
  onClose: () => void;
}

function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  if (!project) return null;

  return (
    <Dialog open={!!project} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{project.title}</DialogTitle>
          <DialogDescription>{project.description}</DialogDescription>
        </DialogHeader>

        <div className="relative h-64 md:h-80 mt-4 rounded-md overflow-hidden">
          <Image
            src={assetPath(project.imageUrl)}
            alt={project.title}
            fill
            style={{ objectFit: "cover" }}
          />
        </div>

        <div className="mt-4">
          <h4 className="text-lg font-semibold mb-2">Sobre este projeto</h4>
          <p className="text-muted-foreground">
            {project.longDescription || project.description}
          </p>
        </div>

        <div className="mt-4">
          <h4 className="text-lg font-semibold mb-2">Tecnologias</h4>
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex gap-4 mt-6">
          {project.liveUrl && (
            <Button asChild>
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                Ver Demonstração <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          )}
          {project.githubUrl && (
            <Button variant="outline" asChild>
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                Repositório no GitHub <Github className="ml-2 h-4 w-4" />
              </a>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
