import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/events/")({
  component: () => <p className="wrap py-40">E</p>,
});
