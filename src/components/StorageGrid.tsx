import { STORAGE_SLOTS, type Order } from "@/types/order";
import { cn } from "@/lib/utils";

interface Props {
  orders: Order[];
}

export function StorageGrid({ orders }: Props) {
  const bySlot = new Map<number, Order>();
  orders
    .filter((o) => o.status === "estoque" && o.slot != null)
    .forEach((o) => bySlot.set(o.slot!, o));

  return (
    <div className="grid grid-cols-5 gap-3 sm:grid-cols-6 md:grid-cols-10">
      {STORAGE_SLOTS.map((n) => {
        const order = bySlot.get(n);
        const occupied = !!order;
        return (
          <div
            key={n}
            className={cn(
              "relative aspect-square rounded-xl border-2 p-2 flex flex-col items-center justify-center text-center transition-all",
              occupied
                ? "border-primary bg-primary/10 animate-pulse-soft"
                : "border-dashed border-border bg-muted/30",
            )}
          >
            <div
              className={cn(
                "text-xs font-semibold",
                occupied ? "text-primary" : "text-muted-foreground",
              )}
            >
              BOX
            </div>
            <div
              className={cn(
                "text-2xl font-bold leading-none",
                occupied ? "text-primary" : "text-muted-foreground/60",
              )}
            >
              {n}
            </div>
            {order && (
              <div className="mt-1 text-[10px] leading-tight text-foreground">
                <div className="font-bold truncate max-w-full">#{order.orderId}</div>
                <div className="text-muted-foreground truncate max-w-full">{order.app}</div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
