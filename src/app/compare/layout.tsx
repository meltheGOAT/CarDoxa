import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compare Vehicles",
  description:
    "Compare two vehicles side by side with CarDoxa's VIN Battle tool. Decode specs, safety records, and history to find the better car.",
};

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
