import type { Metadata } from "next";
import PassportView from "@/components/PassportView";

export const metadata: Metadata = { title: "Tree passport | GreenPulse" };

export default function TreePage() {
  return <PassportView />;
}
