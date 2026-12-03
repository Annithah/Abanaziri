import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/programmes/$slug")({
  component: () => <p className="wrap py-40">PS</p>,
});
