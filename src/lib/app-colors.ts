import type { DeliveryApp } from "@/types/order";

export const appColorMap: Record<
  DeliveryApp,
  { bg: string; border: string; text: string; badge: string; badgeText: string }
> = {
  iFood: {
    bg: "bg-ifood/10",
    border: "border-ifood/30",
    text: "text-ifood",
    badge: "bg-ifood",
    badgeText: "text-ifood-foreground",
  },
  "99Food": {
    bg: "bg-food99/10",
    border: "border-food99/30",
    text: "text-food99",
    badge: "bg-food99",
    badgeText: "text-food99-foreground",
  },
  "Uber Eats": {
    bg: "bg-uber/8",
    border: "border-uber/20",
    text: "text-uber",
    badge: "bg-uber",
    badgeText: "text-uber-foreground",
  },
  Rappi: {
    bg: "bg-rappi/10",
    border: "border-rappi/30",
    text: "text-rappi",
    badge: "bg-rappi",
    badgeText: "text-rappi-foreground",
  },
  Outro: {
    bg: "bg-outro/10",
    border: "border-outro/30",
    text: "text-outro",
    badge: "bg-outro",
    badgeText: "text-outro-foreground",
  },
};
