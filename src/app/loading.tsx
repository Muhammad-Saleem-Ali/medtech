import { Spinner } from "@/components/ui/LoadingStatus";

export default function Loading() {
  return (
    <div className="route-loading" role="status" aria-live="polite">
      <Spinner size={38} />
      <span>Loading page…</span>
    </div>
  );
}
