import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";

const Dashboard = lazy(() =>
  import("@/components/bustrack/dashboard").then(({ Dashboard }) => ({ default: Dashboard })),
);

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BusTrack | لوحة التحكم الرئيسية" },
      {
        name: "description",
        content:
          "مركز التحكم في النقل الجامعي: متابعة الأسطول والسائقين وخطوط النقل والتقارير التشغيلية.",
      },
      { property: "og:title", content: "BusTrack | لوحة التحكم الرئيسية" },
      {
        property: "og:description",
        content: "إدارة ذكية للأسطول وخطوط النقل الجامعي في مكان واحد.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardRoute,
});

function DashboardRoute() {
  return (
    <Suspense fallback={null}>
      <Dashboard />
    </Suspense>
  );
}
