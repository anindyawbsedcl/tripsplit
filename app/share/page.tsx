import { Suspense } from "react";
import { SharedTripView } from "@/components/shared-trip-view";

export default function SharePage() {
  return (
    <Suspense
      fallback={
        <div className="share-shell">
          <div className="card">Loading shared trip...</div>
        </div>
      }
    >
      <SharedTripView />
    </Suspense>
  );
}
