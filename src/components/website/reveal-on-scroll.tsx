"use client";
import { useEffect } from "react";

export function RevealOnScroll() {
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>(".reveal-on-scroll"));
    if (!sections.length || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) {
        (entry.target as HTMLElement).classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.08, rootMargin: "0px 0px 30px 0px" });
    sections.forEach(el => { el.classList.add("reveal-enabled"); observer.observe(el); });
    return () => { observer.disconnect(); sections.forEach(el => el.classList.remove("reveal-enabled")); };
  }, []);
  return null;
}
