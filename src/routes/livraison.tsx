import { createFileRoute } from "@tanstack/react-router";
import { DeliveryPage } from "@/components/site/OrderPages";
export const Route = createFileRoute("/livraison")({ component: DeliveryPage, head: () => ({ meta: [{ title: "Livraison — SMASH DISTRIC" }] }) });
