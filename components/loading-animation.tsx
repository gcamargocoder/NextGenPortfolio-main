"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { getPersonalInfo } from "@/lib/config";
import { assetPath } from "@/lib/asset-path";

export function LoadingAnimation() {
  const [isLoading, setIsLoading] = useState(true);
  const personalInfo = getPersonalInfo();

  useEffect(() => {
    // Simulate loading time (you can remove this in production)
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // Variants for container animation
  const containerVariants = {
    initial: { opacity: 1 },
    exit: {
      opacity: 0,
      transition: {
        duration: 0.8,
        ease: "easeInOut",
      },
    },
  };

  // Variants for text animation
  const textVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut",
      }
    },
  };

  // Variants for loader animation
  const loaderVariants = {
    animate: {
      scaleX: [0, 1],
      transition: {
        duration: 1.5,
        repeat: Infinity,
        repeatType: "reverse" as const,
        ease: "easeInOut",
      },
    },
  };

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="fixed inset-0 bg-background z-[100] flex flex-col items-center justify-center"
          variants={containerVariants}
          initial="initial"
          exit="exit"
        >
          <motion.div
            variants={textVariants}
            initial="initial"
            animate="animate"
            className="mb-12"
          >
            <Image
              src={assetPath("/images/logo-loading.jpg")}
              alt={`${personalInfo.brand} logo`}
              width={1254}
              height={1254}
              className="h-48 sm:h-56 md:h-64 w-auto mx-auto object-contain"
              priority
            />
          </motion.div>
          
          <motion.div 
            className="w-48 h-1 bg-primary/20 rounded-full overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <motion.div
              className="h-full w-full bg-primary origin-left"
              variants={loaderVariants}
              animate="animate"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}