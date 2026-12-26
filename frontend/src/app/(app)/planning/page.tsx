import { Suspense } from "react";
import PlanningScreen from "@/components/features/planning/PlanningScreen";
import PlanningScreenSkeleton from "@/components/features/planning/PlanningScreenSkeleton";

export const instant = false;

export default function PlanningPage() {
  return (
    <Suspense fallback={<PlanningScreenSkeleton />}>
      <PlanningScreen />
    </Suspense>
  );
}
