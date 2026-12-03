import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/display")({
  component: () => <p className="wrap py-40">D</p>,
});
