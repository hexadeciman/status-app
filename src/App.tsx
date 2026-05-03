import { Dashboard } from "@/components/dashboard/Dashboard";
import { LoginPage } from "@/components/auth/LoginPage";
import { useAuth } from "@/hooks/useAuth";

export default function App() {
  const { session, loading, signIn, signOut } = useAuth();

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </main>
    );
  }

  if (!session) {
    return <LoginPage onSignIn={signIn} />;
  }

  return <Dashboard session={session} onSignOut={signOut} />;
}
