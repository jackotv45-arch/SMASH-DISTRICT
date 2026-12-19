import { createFileRoute } from "@tanstack/react-router";
import { ConfirmationPage } from "@/components/site/OrderPages";
export const Route = createFileRoute("/confirmation")({ component: ConfirmationPage, head: () => ({ meta: [{ title: "Confirmation — SMASH DISTRIC" }] }) });
