"use client";

import React, { useEffect, useRef, useCallback } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  animation?: "reveal-up" | "reveal-left" | "reveal-right" | "reveal-scale";
  delay?: number;
  stagger?: boolean;
}

export function ScrollReveal({
  children,
  className = "",
  animation = "reveal-up",
  delay = 0,
  stagger = false,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add("revealed");
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    },
    [delay]
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(handleIntersect, {
      threshold: 0.15,
      rootMargin: "0px 0px -40px 0px",
    });

    if (stagger) {
      const children = el.querySelectorAll(`.${animation}`);
      children.forEach((child) => observer.observe(child));
    } else {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [animation, stagger, handleIntersect]);

  if (stagger) {
    return (
      <div ref={ref} className={`stagger-children ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={`${animation} ${className}`}>
      {children}
    </div>
  );
}
