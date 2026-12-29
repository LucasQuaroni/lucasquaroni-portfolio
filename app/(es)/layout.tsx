import "../globals.css";
import { metadataFor, Shell } from "@/lib/page";

export { viewport } from "@/lib/page";
export const metadata = metadataFor("es");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="es">{children}</Shell>;
}