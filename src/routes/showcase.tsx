import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/showcase")({
  component: () => <p className="wrap py-40">S</p>,
});
