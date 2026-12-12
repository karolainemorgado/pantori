import { AppShell } from "@/components/nav/AppShell";
import { MOCK_SESSION } from "@/lib/data/mock";
import { IS_DEMO } from "@/lib/mode";

export default function AppLayout({ children }) {
  return <AppShell homeName={IS_DEMO ? "Demo home" : MOCK_SESSION.home.name}>{children}</AppShell>;
}
