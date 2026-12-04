import { lazy, Suspense, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { LoginScreen } from "./login";

const AuthenticatedShell = lazy(() =>
  import("./shell").then(({ AuthenticatedShell: Component }) => ({ default: Component })),
);

export function LoginGate({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [authenticated, setAuthenticated] = useState(false);

  if (!authenticated) {
    return (
      <LoginScreen
        onLogin={(rememberMe) => {
          void rememberMe;
          setAuthenticated(true);
          void navigate({ to: "/" });
        }}
      />
    );
  }

  return (
    <Suspense fallback={null}>
      <AuthenticatedShell onLogout={() => setAuthenticated(false)}>{children}</AuthenticatedShell>
    </Suspense>
  );
}
