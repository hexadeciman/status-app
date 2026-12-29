import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { useServerStreams } from "@/hooks/useServerStreams";
import { DashboardView } from "./DashboardView";

type DashboardProps = {
  session: Session;
  onSignOut: () => Promise<void>;
};

export function Dashboard({ session, onSignOut }: DashboardProps) {
  const { servers } = useServerStreams(session);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return <DashboardView servers={servers} now={now} onSignOut={onSignOut} />;
}
