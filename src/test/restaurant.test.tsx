import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { RestaurantProvider, useRestaurant } from "@/lib/restaurant";
import { CartProvider, useCart } from "@/lib/cart";
import { AdminPage } from "@/components/admin/AdminPage";

afterEach(() => { cleanup(); localStorage.clear(); });

function Probe() {
  const restaurant = useRestaurant();
  const cart = useCart();
  return <div>
    <p data-testid="ready">{String(cart.ready)}</p>
    <p data-testid="subtotal">{cart.subtotal}</p>
    <p data-testid="fee">{cart.deliveryCost(10000)}</p>
    <p data-testid="orders">{restaurant.data.orders.length}</p>
    <p data-testid="status">{restaurant.data.orders[0]?.status}</p>
    <button onClick={() => cart.add("distric", 2)}>Ajouter</button>
    <button onClick={() => restaurant.updateProduct("distric", { name: "Le Distric", description: "Burger", price: 9000, available: true })}>Prix</button>
    <button onClick={() => restaurant.updateSettings({ deliveryFee: 1000, freeDelivery: 20000 })}>Livraison</button>
    <button onClick={restaurant.addExamples}>Exemples</button>
    <button onClick={() => restaurant.setStatus("EXEMPLE-1", "terminee")}>Terminer</button>
  </div>;
}
describe("gestion du restaurant", () => {
  it("répercute les prix, les frais et les statuts dans les données locales", async () => {
    render(<RestaurantProvider><CartProvider><Probe /></CartProvider></RestaurantProvider>);
    await waitFor(() => expect(screen.getByTestId("ready")).toHaveTextContent("true"));
    fireEvent.click(screen.getByText("Ajouter"));
    expect(screen.getByTestId("subtotal")).toHaveTextContent("15600");
    fireEvent.click(screen.getByText("Prix"));
    expect(screen.getByTestId("subtotal")).toHaveTextContent("18000");
    fireEvent.click(screen.getByText("Livraison"));
    expect(screen.getByTestId("fee")).toHaveTextContent("1000");
    fireEvent.click(screen.getByText("Exemples"));
    expect(screen.getByTestId("orders")).toHaveTextContent("8");
    fireEvent.click(screen.getByText("Terminer"));
    expect(screen.getByTestId("status")).toHaveTextContent("terminee");
  });
  it("affiche les sections de gestion", async () => {
    render(<RestaurantProvider><CartProvider><AdminPage /></CartProvider></RestaurantProvider>);
    await screen.findByText("7 derniers jours");
    fireEvent.click(screen.getByRole("button", { name: "Carte" }));
    expect(screen.getByRole("heading", { name: /Gestion de la carte/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Livraison" }));
    expect(screen.getByRole("heading", { name: /Paramètres de livraison/i })).toBeInTheDocument();
  });
});
