import { Breadcrumbs } from "./Breadcrumbs";

export function PageIntro({ name, title, description }: { name: string; title: string; description: string }) {
  return (
    <div className="page-intro">
      <div className="shell">
        <Breadcrumbs items={[{ name }]} />
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </div>
  );
}
