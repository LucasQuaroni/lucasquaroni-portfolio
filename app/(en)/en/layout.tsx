import "../../globals.css";
import { metadataFor, Shell } from "@/lib/page";

export { viewport } from "@/lib/page";
export const metadata = metadataFor("en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="en">{children}</Shell>;
}