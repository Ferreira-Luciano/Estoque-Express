import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { STORAGE_SLOTS, type Order, type OrderStatus } from "@/types/order";
import { appColorMap } from "@/lib/app-colors";
import { CheckCircle2, ChefHat, Package, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  order: Order;
  onUpdateStatus: (id: string, status: OrderStatus, slot?: number) => void;
  onRemove: (id: string) => void;
  occupiedSlots?: Set<number>;
}

const statusConfig: Record<OrderStatus, { label: string; icon: React.ElementType; bar: string }> = {
  preparo: { label: "Em preparo", icon: ChefHat, bar: "bg-warning" },
  estoque: { label: "No estoque", icon: Package, bar: "bg-primary" },
  entregue: { label: "Entregue", icon: CheckCircle2, bar: "bg-success" },
};

export function OrderCard({ order, onUpdateStatus, onRemove, occupiedSlots }: Props) {
  const cfg = statusConfig[order.status];
  const Icon = cfg.icon;
  const taken = occupiedSlots ?? new Set<number>();
  const app = appColorMap[order.app];

  return (
    <Card className={cn("overflow-hidden", app.bg)}>
      <div className={cn("h-1 w-full", cfg.bar)} />
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className={cn("text-xs uppercase tracking-wider font-semibold", app.text)}>{order.app}</div>
            <div className="text-2xl font-bold">#{order.orderId}</div>
          </div>
          {order.status === "estoque" && order.slot != null && (
            <div className={cn("flex flex-col items-center justify-center rounded-lg px-3 py-2 min-w-[64px]", app.badge, app.badgeText)}>
              <span className="text-[10px] uppercase">Box</span>
              <span className="text-2xl font-bold leading-none">{order.slot}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Icon className="h-4 w-4" />
          <span>{cfg.label}</span>
        </div>

        {order.status === "preparo" && (
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground">Mover para box do estoque:</div>
            <div className="grid grid-cols-6 gap-1.5">
              {STORAGE_SLOTS.map((n) => {
                const isTaken = taken.has(n);
                return (
                  <Button
                    key={n}
                    variant="outline"
                    size="sm"
                    disabled={isTaken}
                    title={isTaken ? "Box ocupado" : `Box ${n}`}
                    className={cn(
                      "h-9 px-0 text-sm font-semibold",
                      isTaken && "opacity-40 line-through",
                    )}
                    onClick={() => onUpdateStatus(order.id, "estoque", n)}
                  >
                    {n}
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        {order.status === "estoque" && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onUpdateStatus(order.id, "preparo")}
            >
              Voltar p/ preparo
            </Button>
            <Button
              className="flex-1 bg-success text-success-foreground hover:bg-success/90"
              onClick={() => onUpdateStatus(order.id, "entregue")}
            >
              <CheckCircle2 /> Entregue
            </Button>
          </div>
        )}

        {order.status === "entregue" && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-muted-foreground"
            onClick={() => onRemove(order.id)}
          >
            <Trash2 /> Remover
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
