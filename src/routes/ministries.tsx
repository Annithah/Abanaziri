import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/ministries")({
  component: () => <p className="wrap py-40">M</p>,
});
