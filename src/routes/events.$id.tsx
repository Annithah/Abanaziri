import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/events/$id")({
  component: () => <p className="wrap py-40">EI</p>,
});
