"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export type HomepageBannerSlide = {
  id: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  imageDesktop?: string | null;
  imageMobile?: string | null;
  buttonText?: string | null;
  buttonUrl?: string | null;
  textAlignment?: string | null;
};

type Props = { slides: HomepageBannerSlide[] };

export function HomepageBannerCarousel({ slides }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStart = useRef<number | null>(null);
  const total = slides.length;

  const goTo = useCallback((index: number) => {
    setActiveIndex((index + total) % total);
  }, [total]);
  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const previous = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (total < 2 || paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % total);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [total, paused, reducedMotion]);

  if (!total) return null;

  return (
    <section
      className="home-banner-carousel"
      aria-label="Featured Monoline Academy banners"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={(event) => { if (event.key === "ArrowRight") next(); if (event.key === "ArrowLeft") previous(); }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }}
      onTouchEnd={(event) => {
        if (touchStart.current === null) return;
        const delta = event.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(delta) > 45) delta < 0 ? next() : previous();
        touchStart.current = null;
      }}
    >
      <div className="home-banner-track" aria-live="polite">
        {slides.map((slide, index) => {
          const fallbackIndex = (index % 3) + 1;
          const desktopImage = slide.imageDesktop || `/images/home-banner-${fallbackIndex}.webp`;
          const mobileImage = slide.imageMobile || slide.imageDesktop || `/images/home-banner-${fallbackIndex}-mobile.webp`;
          const alignment = ["left", "center", "right"].includes(slide.textAlignment || "") ? slide.textAlignment : "left";
          const active = index === activeIndex;
          return (
            <article
              className={`home-banner-slide ${active ? "is-active" : ""}`}
              key={slide.id}
              aria-hidden={!active}
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${total}: ${slide.title}`}
            >
              <picture className="home-banner-picture">
                <source media="(max-width: 767px)" srcSet={mobileImage} />
                <img
                  src={desktopImage}
                  alt=""
                  width="2138"
                  height="736"
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  draggable={false}
                />
              </picture>
              <div className="home-banner-shade" />
              <div className={`home-banner-content align-${alignment}`}>
                <span className="home-banner-eyebrow">{slide.subtitle || "PROFESSIONAL TRAINING  •  PRACTICAL SKILLS  •  CAREER GROWTH"}</span>
                <h1>{slide.title}</h1>
                <p>{slide.description || "Build practical skills and confidence for a successful accounting career with Monoline Academy."}</p>
                <div className="home-banner-actions">
                  <Link href={slide.buttonUrl || "/contact?type=enrolment"} className="home-banner-primary">
                    {slide.buttonText || "Enroll Now"}<ArrowRight size={18} />
                  </Link>
                  <Link href="/contact?type=demo" className="home-banner-secondary">Book Demo</Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {total > 1 && (
        <>
          <button type="button" className="home-banner-arrow home-banner-prev" onClick={previous} aria-label="Previous banner">
            <ChevronLeft size={27} />
          </button>
          <button type="button" className="home-banner-arrow home-banner-next" onClick={next} aria-label="Next banner">
            <ChevronRight size={27} />
          </button>
          <div className="home-banner-controls">
            <div className="home-banner-dots" role="group" aria-label="Choose banner">
              {slides.map((slide, index) => (
                <button
                  type="button"
                  key={slide.id}
                  className={`home-banner-dot ${index === activeIndex ? "is-active" : ""}`}
                  onClick={() => goTo(index)}
                  aria-label={`Show banner ${index + 1}`}
                  aria-current={index === activeIndex ? "true" : undefined}
                />
              ))}
            </div>
            <span className="home-banner-counter">{String(activeIndex + 1).padStart(2, "0")} <i>/</i> {String(total).padStart(2, "0")}</span>
            <button
              type="button"
              className="home-banner-play"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? "Resume automatic banner scrolling" : "Pause automatic banner scrolling"}
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
