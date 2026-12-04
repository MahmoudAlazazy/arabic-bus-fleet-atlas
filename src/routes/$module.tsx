import { lazy, Suspense } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { moduleTitles } from "@/lib/bustrack-data";

const ModulePage = lazy(() =>
  import("@/components/bustrack/modules").then(({ ModulePage }) => ({ default: ModulePage })),
);

export const Route = createFileRoute("/$module")({
  beforeLoad: ({ params }) => {
    if (!moduleTitles[params.module]) throw notFound();
  },
  head: ({ params }) => {
    const title = `BusTrack | ${moduleTitles[params.module] ?? "النقل الجامعي"}`;
    const description = `${moduleTitles[params.module] ?? "إدارة النقل"} في منظومة BusTrack للنقل الجامعي، ومتابعة العمليات على الخطوط الثابتة.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ManagementRoute,
});

function ManagementRoute() {
  const { module } = Route.useParams();
  return (
    <Suspense fallback={null}>
      <ModulePage module={module} />
    </Suspense>
  );
}
