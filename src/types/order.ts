export type OrderStatus = "preparo" | "estoque" | "entregue";

export const DELIVERY_APPS = ["iFood", "99Food", "Uber Eats", "Rappi", "Outro"] as const;
export type DeliveryApp = (typeof DELIVERY_APPS)[number];

export const STORAGE_SLOTS = Array.from({ length: 30 }, (_, i) => i + 1);

export interface Order {
  id: string;
  orderId: string;
  app: DeliveryApp;
  status: OrderStatus;
  slot?: number;
  createdAt: number;
  updatedAt: number;
}
