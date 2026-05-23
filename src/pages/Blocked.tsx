import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Lock, LogOut, RefreshCw } from "lucide-react";

const MP_URL =
  "https://www.mercadopago.com.br/subscriptions/checkout?preapproval_plan_id=5e7de6bc18d642adb05f0757353b16b7";

const Blocked = () => {
  const { profile, signOut, refreshProfile } = useAuth();
  const expired = profile && new Date(profile.trial_ends_at).getTime() < Date.now();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <Lock className="h-7 w-7" />
          </div>
          <CardTitle>
            {expired ? "Seu período grátis terminou" : "Assinatura necessária"}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Para continuar usando o Estoque Express, ative sua assinatura por
            <strong> R$ 69/mês</strong>.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <a href={MP_URL} target="_blank" rel="noopener noreferrer" className="block">
            <Button className="w-full bg-success text-success-foreground hover:bg-success/90" size="lg">
              Assinar agora · R$ 69/mês
            </Button>
          </a>
          <Button variant="outline" className="w-full" onClick={() => refreshProfile()}>
            <RefreshCw className="h-4 w-4" /> Já paguei, atualizar
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            Após o pagamento, a liberação pode levar alguns minutos. Se demorar, entre em contato.
          </p>
          <Button variant="ghost" className="w-full" onClick={signOut}>
            <LogOut className="h-4 w-4" /> Sair
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Blocked;
