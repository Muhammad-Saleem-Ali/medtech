import type { ReactNode } from "react";

export function SectionHeading({ label, title, description, action, centered = false }: {
  label?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  centered?: boolean;
}) {
  return (
    <div className={`section-heading ${centered ? "section-heading--center" : ""}`}>
      <div>
        {label && <p className="eyebrow">{label}</p>}
        <h2>{title}</h2>
        {description && <p className="section-description">{description}</p>}
      </div>
      {action}
    </div>
  );
}
