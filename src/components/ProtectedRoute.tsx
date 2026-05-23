import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import Blocked from "@/pages/Blocked";

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading, hasAccess } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Carregando...
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (!hasAccess) return <Blocked />;
  return <>{children}</>;
};
