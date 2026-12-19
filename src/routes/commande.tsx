import { createFileRoute } from "@tanstack/react-router";
import { DeliveryPage } from "@/components/site/OrderPages";
export const Route = createFileRoute("/commande")({ component: DeliveryPage, head: () => ({ meta: [{ title: "Livraison et paiement — SMASH DISTRIC" }] }) });
