import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/gallery")({
  component: () => <p className="wrap py-40">G</p>,
});
