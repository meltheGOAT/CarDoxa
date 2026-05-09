import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about CarDoxa — the vehicle intelligence platform helping Nigerian car buyers make informed decisions with detailed VIN history reports.",
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
