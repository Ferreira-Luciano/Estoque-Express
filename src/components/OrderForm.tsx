import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DELIVERY_APPS, type DeliveryApp } from "@/types/order";
import { toast } from "sonner";
import { Plus } from "lucide-react";

interface Props {
  onAdd: (data: { orderId: string; app: DeliveryApp }) => void;
}

export function OrderForm({ onAdd }: Props) {
  const [orderId, setOrderId] = useState("");
  const [app, setApp] = useState<DeliveryApp>("iFood");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = orderId.trim();
    if (!trimmed) {
      toast.error("Informe o ID do pedido");
      return;
    }
    if (trimmed.length > 30) {
      toast.error("ID muito longo");
      return;
    }
    onAdd({ orderId: trimmed, app });
    setOrderId("");
    toast.success("Pedido adicionado em preparo");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Novo pedido</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <div className="space-y-2">
            <Label htmlFor="orderId">ID do pedido</Label>
            <Input
              id="orderId"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Ex: 1234"
              maxLength={30}
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="app">App de entrega</Label>
            <select
              id="app"
              value={app}
              onChange={(e) => setApp(e.target.value as DeliveryApp)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {DELIVERY_APPS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" size="lg" className="md:h-10">
            <Plus /> Adicionar
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
