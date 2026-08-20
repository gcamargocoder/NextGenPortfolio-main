"use client";

import { SectionContainer } from "@/components/section-container";
import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

export function AboutSection() {
  return (
    <SectionContainer id="about">
      <SectionHeading
        title="Sobre Mim"
        subtitle="Sou um desenvolvedor apaixonado por criar experiências bonitas, funcionais e fáceis de usar."
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true, margin: "-100px" }}
        className="max-w-3xl mx-auto"
      >
        <motion.div
          whileHover={{ y: -6, transition: { type: "spring", stiffness: 300, damping: 20 } }}
        >
          <Card className="card-interactive">
            <CardContent className="pt-6 space-y-4 text-muted-foreground text-base md:text-lg leading-relaxed">
              <p>
                Desenvolvedor Full Stack focado na criação de sistemas SaaS completos, com experiência prática no desenvolvimento de aplicações escaláveis, multi-tenant e orientadas a negócios reais.
                </p>
              <p>Atuo no desenvolvimento de soluções que vão do front-end ao back-end, utilizando tecnologias como JavaScript, TypeScript, React e Node.js, com integração a bancos de dados e serviços externos.
                </p>
              <p>
                Tenho experiência na construção de sistemas com:
                - Arquitetura multi-tenant
                - Autenticação e controle de acesso
                - Integração com APIs
                - Pagamentos recorrentes
                - Dashboards e gestão de dados em tempo real               </p>
              <p>
                Desenvolvi e concluí múltiplas plataformas SaaS para diferentes segmentos de mercado, participando de todas as etapas do desenvolvimento, desde a modelagem da solução e arquitetura até a implementação, testes e entrega final.
                </p>
              <p>
                Meu foco é criar soluções que resolvam problemas reais de negócio, automatizem processos, aumentem a produtividade e proporcionem uma experiência eficiente para empresas de diferentes segmentos.
                </p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </SectionContainer>
  );
}
