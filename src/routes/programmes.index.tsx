import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/programmes/")({
  component: () => <p className="wrap py-40">P</p>,
});
