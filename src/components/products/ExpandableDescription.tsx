"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

const visibleLines = 5;

export function ExpandableDescription({ description }: { description: string }) {
  const descriptionId = useId();
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const paragraph = paragraphRef.current;
    if (!paragraph) return;

    const observer = new ResizeObserver(() => {
      const lineHeight = Number.parseFloat(getComputedStyle(paragraph).lineHeight);
      const previousClamp = paragraph.style.webkitLineClamp;
      const previousOverflow = paragraph.style.overflow;

      paragraph.style.webkitLineClamp = "unset";
      paragraph.style.overflow = "visible";
      const fullHeight = paragraph.scrollHeight;
      paragraph.style.webkitLineClamp = previousClamp;
      paragraph.style.overflow = previousOverflow;

      setHasMore(fullHeight > lineHeight * visibleLines + 1);
    });

    observer.observe(paragraph);
    return () => observer.disconnect();
  }, [description]);

  return (
    <div className="detail-description">
      <p id={descriptionId} ref={paragraphRef} className={`detail-summary${expanded ? "" : " detail-summary--clamped"}`}>
        {description}
      </p>
      {hasMore && (
        <button
          type="button"
          className="detail-read-more"
          aria-controls={descriptionId}
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? "Read less" : "Read more"}
          <ChevronDown size={17} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
