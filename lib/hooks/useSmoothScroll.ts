'use client';

export function useSmoothScroll() {
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return { scrollToSection };
}
