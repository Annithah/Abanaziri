import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/give")({
  component: () => <p className="wrap py-40">Give</p>,
});
