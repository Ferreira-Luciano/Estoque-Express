import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DeliveryDashboard } from "@/components/DeliveryDashboard";
import { useOrders } from "@/hooks/useOrders";
import { ArrowLeft, Bike, ChefHat, Package } from "lucide-react";

const Dashboard = () => {
  const { orders } = useOrders();
  const preparo = orders.filter((o) => o.status === "preparo").length;
  const estoque = orders.filter((o) => o.status === "estoque").length;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container flex items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Bike className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold leading-tight">Painel do Entregador</h1>
              <p className="text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><ChefHat className="h-3 w-3 text-warning" /> {preparo} em preparo</span>
                {" · "}
                <span className="inline-flex items-center gap-1"><Package className="h-3 w-3 text-primary" /> {estoque} no estoque</span>
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/">
              <ArrowLeft className="h-4 w-4" /> Voltar
            </Link>
          </Button>
        </div>
      </header>

      <main className="container py-6">
        <DeliveryDashboard orders={orders} intervalMs={30000} perSlide={8} />
      </main>
    </div>
  );
};

export default Dashboard;
