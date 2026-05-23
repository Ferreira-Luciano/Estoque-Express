import { useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderForm } from "@/components/OrderForm";
import { OrderCard } from "@/components/OrderCard";
import { StorageGrid } from "@/components/StorageGrid";
import { DeliveryDashboard } from "@/components/DeliveryDashboard";
import { useOrders } from "@/hooks/useOrders";
import { ChefHat, Package, CheckCircle2, Bike, Monitor, LogOut, Share2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import type { OrderStatus } from "@/types/order";

const Index = () => {
  const { orders, addOrder, updateStatus, removeOrder, clearDelivered } = useOrders();
  const { profile, daysLeft, signOut } = useAuth();

  const { preparo, estoque, entregue, occupiedSlots } = useMemo(() => {
    const occ = new Set<number>();
    orders.forEach((o) => {
      if (o.status === "estoque" && o.slot != null) occ.add(o.slot);
    });
    return {
      preparo: orders.filter((o) => o.status === "preparo"),
      estoque: orders.filter((o) => o.status === "estoque"),
      entregue: orders.filter((o) => o.status === "entregue"),
      occupiedSlots: occ,
    };
  }, [orders]);

  const handleUpdateStatus = async (id: string, status: OrderStatus, slot?: number) => {
    const ok = await updateStatus(id, status, slot);
    if (ok === false) {
      toast.error(`Box ${slot} já está ocupado`);
    }
  };

  const copyShareLink = async () => {
    if (!profile?.share_token) return;
    const url = `${window.location.origin}/view/${profile.share_token}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copiado! Abra em outro aparelho para visualizar.");
    } catch {
      window.prompt("Copie o link do painel:", url);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container flex items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Bike className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold leading-tight">Estoque Express</h1>
              <p className="text-xs text-muted-foreground">Organize entregas em boxes numerados</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/dashboard">
                <Monitor className="h-4 w-4" /> Painel entregador
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={copyShareLink} title="Copiar link do painel para abrir em outro aparelho">
              <Share2 className="h-4 w-4" /> Compartilhar painel
            </Button>
            {profile?.subscription_status === "trial" && (
              <a
                href="https://www.mercadopago.com.br/subscriptions/checkout?preapproval_plan_id=5e7de6bc18d642adb05f0757353b16b7"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-col items-end rounded-md bg-success px-3 py-2 text-xs font-semibold text-success-foreground shadow-sm transition-opacity hover:opacity-90 sm:flex-row sm:items-center sm:gap-2"
              >
                <span>{daysLeft} {daysLeft === 1 ? "dia" : "dias"} grátis</span>
                <span className="opacity-90 sm:opacity-100">· Assinar R$ 69/mês</span>
              </a>
            )}
            <Button variant="ghost" size="sm" onClick={signOut} title="Sair">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-6 space-y-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard icon={ChefHat} label="Em preparo" value={preparo.length} tone="warning" />
          <StatCard icon={Package} label="No estoque" value={estoque.length} tone="primary" />
          <StatCard icon={CheckCircle2} label="Entregues hoje" value={entregue.length} tone="success" />
        </div>

        <Tabs defaultValue="atendente" className="space-y-4">
          <TabsList className="grid w-full max-w-2xl grid-cols-3">
            <TabsTrigger value="atendente">Atendente</TabsTrigger>
            <TabsTrigger value="painel">Mapa do estoque</TabsTrigger>
            <TabsTrigger value="dashboard">
              <Monitor className="mr-1 h-4 w-4" /> Dashboard
            </TabsTrigger>
          </TabsList>

          <TabsContent value="atendente" className="space-y-6">
            <OrderForm onAdd={addOrder} />

            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <ChefHat className="h-5 w-5 text-warning" /> Em preparo ({preparo.length})
              </h2>
              {preparo.length === 0 ? (
                <EmptyState text="Nenhum pedido em preparo" />
              ) : (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {preparo.map((o) => (
                    <OrderCard
                      key={o.id}
                      order={o}
                      onUpdateStatus={handleUpdateStatus}
                      onRemove={removeOrder}
                      occupiedSlots={occupiedSlots}
                    />
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Package className="h-5 w-5 text-primary" /> No estoque ({estoque.length})
              </h2>
              {estoque.length === 0 ? (
                <EmptyState text="Nenhum pedido no estoque" />
              ) : (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {estoque.map((o) => (
                    <OrderCard
                      key={o.id}
                      order={o}
                      onUpdateStatus={handleUpdateStatus}
                      onRemove={removeOrder}
                      occupiedSlots={occupiedSlots}
                    />
                  ))}
                </div>
              )}
            </section>

            {entregue.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-semibold">
                    <CheckCircle2 className="h-5 w-5 text-success" /> Entregues ({entregue.length})
                  </h2>
                  <Button variant="ghost" size="sm" onClick={clearDelivered}>
                    Limpar todos
                  </Button>
                </div>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {entregue.map((o) => (
                    <OrderCard
                      key={o.id}
                      order={o}
                      onUpdateStatus={handleUpdateStatus}
                      onRemove={removeOrder}
                      occupiedSlots={occupiedSlots}
                    />
                  ))}
                </div>
              </section>
            )}
          </TabsContent>

          <TabsContent value="painel" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" /> Mapa do estoque
                </CardTitle>
              </CardHeader>
              <CardContent>
                <StorageGrid orders={orders} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="h-5 w-5 text-primary" /> Painel do entregador
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Pedidos em preparo e no estoque — troca a cada 30 segundos
                </p>
              </CardHeader>
              <CardContent>
                <DeliveryDashboard orders={orders} intervalMs={30000} perSlide={8} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  tone: "warning" | "primary" | "success";
}) {
  const toneMap = {
    warning: "bg-warning/10 text-warning",
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
  } as const;
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${toneMap[tone]}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
          <div className="text-2xl font-bold">{value}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">{text}</div>
  );
}

export default Index;
