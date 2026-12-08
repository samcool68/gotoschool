import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/schools/$name/branches/$branchId")({
  head: ({ params }) => ({
    meta: [{ title: `${decodeURIComponent(params.name)} — Pick a grade` }],
  }),
  component: () => <Outlet />,
});