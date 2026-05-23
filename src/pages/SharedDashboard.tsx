import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useOrders } from "@/hooks/useOrders";
import { DeliveryDashboard } from "@/components/DeliveryDashboard";
import { Bike, ChefHat, Package } from "lucide-react";

const SharedDashboard = () => {
  const { token } = useParams<{ token: string }>();
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [storeName, setStoreName] = useState<string>("");
  const [status, setStatus] = useState<"loading" | "ok" | "notfound">("loading");

  useEffect(() => {
    if (!token) {
      setStatus("notfound");
      return;
    }
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("id, store_name")
        .eq("share_token", token)
        .maybeSingle();
      if (data) {
        setOwnerId(data.id);
        setStoreName(data.store_name ?? "Estabelecimento");
        setStatus("ok");
      } else {
        setStatus("notfound");
      }
    })();
  }, [token]);

  const { orders } = useOrders(ownerId ?? undefined);
  const preparo = orders.filter((o) => o.status === "preparo").length;
  const estoque = orders.filter((o) => o.status === "estoque").length;

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Carregando painel...
      </div>
    );
  }

  if (status === "notfound") {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Link inválido ou expirado.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container flex items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Bike className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold leading-tight">{storeName}</h1>
              <p className="text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><ChefHat className="h-3 w-3 text-warning" /> {preparo} em preparo</span>
                {" · "}
                <span className="inline-flex items-center gap-1"><Package className="h-3 w-3 text-primary" /> {estoque} no estoque</span>
              </p>
            </div>
          </div>
          <span className="text-xs text-muted-foreground">Atualização em tempo real</span>
        </div>
      </header>

      <main className="container py-6">
        <DeliveryDashboard orders={orders} intervalMs={30000} perSlide={8} />
      </main>
    </div>
  );
};

export default SharedDashboard;
