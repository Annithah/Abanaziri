import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/legal")({
  component: () => <p className="wrap py-40">L</p>,
});
