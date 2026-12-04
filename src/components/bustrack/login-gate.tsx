import { lazy, Suspense, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { LoginScreen } from "./login";

const AuthenticatedShell = lazy(() =>
  import("./shell").then(({ AuthenticatedShell: Component }) => ({ default: Component })),
);

// Temporary preview mode: open the dashboard without showing the login screen.
// Set this to false when authentication should be enforced again.
const BYPASS_LOGIN = false;

export function LoginGate({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [authenticated, setAuthenticated] = useState(BYPASS_LOGIN);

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
