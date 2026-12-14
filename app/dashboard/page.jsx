import { Suspense } from "react";
import DashboardView from "@/components/dashboard/DashboardView";

export const metadata = { title: "Today · Fitness Pro" };

const DashboardPage = () => (
  <Suspense
    fallback={
      <p className='py-16 text-center text-muted-foreground'>Loading…</p>
    }
  >
    <DashboardView />
  </Suspense>
);

export default DashboardPage;
