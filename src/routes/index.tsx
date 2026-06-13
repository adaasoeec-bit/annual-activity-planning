import { createFileRoute } from "@tanstack/react-router";
import AapApp from "@/components/AapApp.jsx";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "University Annual Action Plan" },
      { name: "description", content: "Plan, submit, review and report on quarterly activity plans across academic, admin and research wings." },
      { property: "og:title", content: "University Annual Action Plan" },
      { property: "og:description", content: "Plan, submit, review and report on quarterly activity plans across academic, admin and research wings." },
    ],
  }),
  component: () => <AapApp />,
  ssr: false,
});

