import { createFileRoute } from "@tanstack/react-router";
import { CartPage } from "@/components/site/OrderPages";
export const Route = createFileRoute("/panier")({ component: CartPage, head: () => ({ meta: [{ title: "Mon panier — SMASH DISTRIC" }] }) });
