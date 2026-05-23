import { useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import type { Order } from "@/types/order";
import { appColorMap } from "@/lib/app-colors";
import { ChefHat, Package } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  orders: Order[];
  /** ms between auto slides */
  intervalMs?: number;
  /** cards per slide */
  perSlide?: number;
}

function chunk<T>(arr: T[], size: number): T[][] {
  if (arr.length === 0) return [[]];
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function BigCard({ order }: { order: Order }) {
  const isEstoque = order.status === "estoque";
  const app = appColorMap[order.app];
  return (
    <div
      className={cn(
        "flex h-full flex-col justify-between rounded-2xl border-2 p-5 shadow-sm transition-all",
        app.bg,
        app.border,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className={cn("text-xs font-semibold uppercase tracking-wider", app.text)}>
            {order.app}
          </div>
          <div className="truncate text-3xl font-extrabold leading-tight">
            #{order.orderId}
          </div>
        </div>
        {isEstoque && order.slot != null ? (
          <div className={cn("flex min-w-[72px] flex-col items-center justify-center rounded-xl px-3 py-2", app.badge, app.badgeText)}>
            <span className="text-[10px] uppercase">Box</span>
            <span className="text-3xl font-extrabold leading-none">{order.slot}</span>
          </div>
        ) : (
          <div className={cn("flex min-w-[72px] items-center justify-center rounded-xl px-3 py-2", app.badge, app.badgeText)}>
            <ChefHat className="h-6 w-6" />
          </div>
        )}
      </div>
      <div className={cn("mt-3 flex items-center gap-2 text-sm font-semibold", app.text)}>
        {isEstoque ? <Package className="h-4 w-4" /> : <ChefHat className="h-4 w-4" />}
        {isEstoque ? "No estoque" : "Em preparo"}
      </div>
    </div>
  );
}

export function DeliveryDashboard({ orders, intervalMs = 30000, perSlide = 8 }: Props) {
  const visible = useMemo(
    () =>
      orders
        .filter((o) => o.status === "estoque" || o.status === "preparo")
        .sort((a, b) => {
          // estoque primeiro, depois por slot/criado
          if (a.status !== b.status) return a.status === "estoque" ? -1 : 1;
          if (a.status === "estoque" && b.status === "estoque") {
            return (a.slot ?? 0) - (b.slot ?? 0);
          }
          return a.createdAt - b.createdAt;
        }),
    [orders],
  );

  const slides = useMemo(() => chunk(visible, perSlide), [visible, perSlide]);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    if (slides.length <= 1) return;
    const id = setInterval(() => {
      emblaApi.scrollNext();
    }, intervalMs);
    return () => clearInterval(id);
  }, [emblaApi, slides.length, intervalMs]);

  // re-init quando o número de slides muda
  useEffect(() => {
    emblaApi?.reInit();
  }, [emblaApi, slides.length]);

  if (visible.length === 0) {
    return (
      <div className="rounded-xl border border-dashed py-16 text-center text-muted-foreground">
        Nenhum pedido em preparo ou no estoque
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {slides.map((group, i) => (
            <div key={i} className="min-w-0 shrink-0 grow-0 basis-full">
              <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {group.map((o) => (
                  <BigCard key={o.id} order={o} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              aria-label={`Ir para página ${i + 1}`}
              onClick={() => emblaApi?.scrollTo(i)}
              className={cn(
                "h-2 rounded-full transition-all",
                i === selected ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
