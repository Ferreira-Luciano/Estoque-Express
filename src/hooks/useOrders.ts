import { useEffect, useState, useCallback } from "react";
import type { Order, OrderStatus, DeliveryApp } from "@/types/order";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

type Row = {
  id: string;
  user_id: string;
  order_ref: string;
  app: string;
  status: string;
  slot: number | null;
  created_at: string;
  updated_at: string;
};

function rowToOrder(r: Row): Order {
  return {
    id: r.id,
    orderId: r.order_ref,
    app: r.app as DeliveryApp,
    status: r.status as OrderStatus,
    slot: r.slot ?? undefined,
    createdAt: new Date(r.created_at).getTime(),
    updatedAt: new Date(r.updated_at).getTime(),
  };
}

/**
 * Hook para gerenciar pedidos.
 * @param readOnlyUserId quando passado, carrega pedidos desse usuário em modo somente leitura
 *                      (usado pela página pública /view/:token). Sem isso, usa o usuário logado.
 */
export function useOrders(readOnlyUserId?: string) {
  const { user } = useAuth();
  const ownerId = readOnlyUserId ?? user?.id ?? null;
  const readOnly = !!readOnlyUserId;

  const [orders, setOrders] = useState<Order[]>([]);

  // Initial load + realtime subscription
  useEffect(() => {
    if (!ownerId) {
      setOrders([]);
      return;
    }
    let cancelled = false;

    const load = async () => {
      const { data } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", ownerId)
        .order("created_at", { ascending: false });
      if (!cancelled && data) setOrders((data as Row[]).map(rowToOrder));
    };
    load();

    const channel = supabase
      .channel(`orders-${ownerId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders", filter: `user_id=eq.${ownerId}` },
        () => load(),
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [ownerId]);

  const addOrder = useCallback(
    async (data: { orderId: string; app: DeliveryApp }) => {
      if (!ownerId || readOnly) return null;
      const { data: inserted, error } = await supabase
        .from("orders")
        .insert({
          user_id: ownerId,
          order_ref: data.orderId.trim(),
          app: data.app,
          status: "preparo",
        })
        .select()
        .single();
      if (error || !inserted) return null;
      return rowToOrder(inserted as Row);
    },
    [ownerId, readOnly],
  );

  const updateStatus = useCallback(
    async (id: string, status: OrderStatus, slot?: number) => {
      if (!ownerId || readOnly) return false;
      if (status === "estoque" && slot != null) {
        const { data: taken } = await supabase
          .from("orders")
          .select("id")
          .eq("user_id", ownerId)
          .eq("status", "estoque")
          .eq("slot", slot)
          .neq("id", id)
          .maybeSingle();
        if (taken) return false;
      }
      const { error } = await supabase
        .from("orders")
        .update({ status, slot: status === "estoque" ? slot ?? null : null })
        .eq("id", id);
      return !error;
    },
    [ownerId, readOnly],
  );

  const removeOrder = useCallback(
    async (id: string) => {
      if (readOnly) return;
      await supabase.from("orders").delete().eq("id", id);
    },
    [readOnly],
  );

  const clearDelivered = useCallback(async () => {
    if (!ownerId || readOnly) return;
    await supabase.from("orders").delete().eq("user_id", ownerId).eq("status", "entregue");
  }, [ownerId, readOnly]);

  return { orders, addOrder, updateStatus, removeOrder, clearDelivered };
}
