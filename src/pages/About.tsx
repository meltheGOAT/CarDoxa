import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Shield, Eye, Users, Target } from "lucide-react";

const values = [
  {
    icon: Shield,
    title: "Transparency",
    description: "Every report we generate is built on verified data sources. No hidden fees, no misleading information.",
  },
  {
    icon: Eye,
    title: "Accuracy",
    description: "We cross-reference multiple databases to ensure the vehicle history we deliver is as complete as possible.",
  },
  {
    icon: Users,
    title: "Customer First",
    description: "Our platform is designed around the needs of real car buyers — fast, simple, and trustworthy.",
  },
  {
    icon: Target,
    title: "Innovation",
    description: "We continuously improve our technology to provide deeper insights and a better user experience.",
  },
];

const About = () => {
  const { ref: heroRef, isVisible: heroVisible } = useScrollAnimation();
  const { ref: valuesRef, isVisible: valuesVisible } = useScrollAnimation();
  const { ref: storyRef, isVisible: storyVisible } = useScrollAnimation();

  return (
    <div className="min-h-screen">
      <Header />
      <main>
        {/* Hero */}
        <section
          ref={heroRef}
          className={`pt-32 pb-16 sm:pt-40 sm:pb-24 px-6 border-b border-border transition-all duration-700 ${
            heroVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <div className="container max-w-4xl">
            <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase mb-4">
              About CarDoxa
            </p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter text-foreground leading-[0.95] mb-6">
              We believe every car
              <br />
              buyer deserves the truth.
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              CarDoxa was founded with a single mission: to make vehicle history
              transparent and accessible to everyone. No more guessing, no more
              hidden surprises.
            </p>
          </div>
        </section>

        {/* Story */}
        <section
          ref={storyRef}
          className={`py-16 sm:py-24 px-6 border-b border-border transition-all duration-700 ${
            storyVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <div className="container max-w-4xl">
            <div className="grid md:grid-cols-2 gap-12 md:gap-16">
              <div>
                <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase mb-4">
                  Our Story
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tighter text-foreground mb-6">
                  Built by car enthusiasts, for car buyers.
                </h2>
              </div>
              <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                <p>
                  We started CarDoxa after experiencing firsthand the frustration
                  of buying a used car without reliable information. Too many
                  buyers were being misled by incomplete or fabricated vehicle
                  histories.
                </p>
                <p>
                  Our team combines expertise in automotive data, software
                  engineering, and consumer protection to deliver a service that
                  puts power back in the buyer's hands.
                </p>
                <p>
                  Today, CarDoxa serves thousands of customers who trust us to
                  provide the clarity they need before making one of life's
                  biggest purchases.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section
          ref={valuesRef}
          className={`py-16 sm:py-24 px-6 transition-all duration-700 ${
            valuesVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <div className="container max-w-4xl">
            <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase mb-4">
              Our Values
            </p>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tighter text-foreground mb-12">
              What drives us every day.
            </h2>
            <div className="grid sm:grid-cols-2 gap-px bg-border border border-border">
              {values.map((value) => (
                <div
                  key={value.title}
                  className="bg-background p-8 sm:p-10 group"
                >
                  <value.icon className="w-5 h-5 text-muted-foreground mb-4 group-hover:text-foreground transition-colors" />
                  <h3 className="text-sm font-bold tracking-tight text-foreground uppercase mb-2">
                    {value.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;
