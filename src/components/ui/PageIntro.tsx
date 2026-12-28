import { PawPrint } from "lucide-react";
import { Breadcrumbs } from "./Breadcrumbs";

export function PageIntro({ name, title, description }: { name: string; title: string; description: string }) {
  return (
    <div className="page-intro">
      <div className="shell page-intro-inner">
        <div className="page-intro-copy">
          <Breadcrumbs items={[{ name }]} />
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="page-intro-art" aria-hidden="true">
          <span className="page-intro-art-orbit" />
          <PawPrint size={78} strokeWidth={1.6} />
          <span className="page-intro-art-spark" />
        </div>
      </div>
    </div>
  );
}
