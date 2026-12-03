import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/prayer-wall")({
  component: () => <p className="wrap py-40">PW</p>,
});
