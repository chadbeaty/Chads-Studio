import type { Metadata } from "next";
import { Shell } from "@/ui/Shell";
import { StoreProvider } from "@/ui/store";
export const metadata: Metadata = { title: "Your return" };
export default function Layout({ children }: { children: React.ReactNode }) { return <StoreProvider><Shell>{children}</Shell></StoreProvider>; }
