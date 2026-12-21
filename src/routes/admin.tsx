import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/AdminPage";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Gestion — SMASH DISTRIC" }, { name: "description", content: "Tableau de gestion du restaurant SMASH DISTRIC." }] }),
  component: AdminPage,
});
