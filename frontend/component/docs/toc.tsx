"use client";

import { useEffect, useState } from "react";

export function Toc({
  sections,
}: {
  sections: { label: string; key: string }[];
}) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const elements = sections
      .map((section) => document.getElementById(section.key))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav aria-label="On this page">
      <p className="text-[13px] font-medium text-foreground">On this page</p>
      <ul className="mt-3 border-l border-line">
        {sections.map((section) => (
          <li key={section.key}>
            <a
              href={`#${section.key}`}
              aria-current={active === section.key ? "location" : undefined}
              className={`-ml-px block border-l-[1.5px] py-1 pl-3 text-[13px] leading-snug transition-colors ${
                active === section.key
                  ? "border-foreground font-medium text-foreground"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
