import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de privacidad · Privacy policy · Memoria Kids",
  description:
    "Qué datos trata Memoria Kids y cómo se protegen los de los menores. What data Memoria Kids handles and how children's data is protected.",
};

export default function PrivacidadLayout({ children }: { children: React.ReactNode }) {
  return children;
}
