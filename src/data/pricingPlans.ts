export interface PricingPlan {
  name: string;
  description: string;
  price: number | string;
  period: string;
  features: string[];
  featured: boolean;
  cta: string;
  checks: number;
}

export const pricingPlans: PricingPlan[] = [
  {
    name: "Basic",
    description: "Quick overview for any vehicle",
    price: 0,
    period: "free",
    features: [
      "Basic Vehicle Summary",
      "VIN Verification",
      "Model & Year Info",
      "Basic Title Check",
      "Limited to 1 Report/Month",
    ],
    featured: false,
    cta: "Get Free Report",
    checks: 1,
  },
  {
    name: "Single Report",
    description: "Perfect for checking one vehicle",
    price: 15000,
    period: "one-time",
    features: [
      "1 Vehicle History Report",
      "Accident & Damage History",
      "Title Information",
      "Mileage Verification",
      "Ownership Records",
      "7-Day Access to Report",
    ],
    featured: false,
    cta: "Get Report",
    checks: 1,
  },
  {
    name: "Multi Check",
    description: "Best for serious car shoppers",
    price: 60000,
    period: "one-time",
    features: [
      "5 Vehicle History Reports",
      "Everything in Single Report",
      "Recall Information",
      "Market Value Estimate",
      "Service History",
      "30-Day Access to Reports",
      "Priority Support",
    ],
    featured: true,
    cta: "Get 5 Reports",
    checks: 5,
  },
  {
    name: "Dealer Pro",
    description: "For dealerships & professionals",
    price: "Custom",
    period: "per month",
    features: [
      "Unlimited Reports",
      "Everything in Multi Check",
      "API Access",
      "Branded Report PDFs",
      "Team Management",
      "Dedicated Account Manager",
      "Custom Integrations",
    ],
    featured: false,
    cta: "Start Free Trial",
    checks: 999, // Represents unlimited
  },
];
