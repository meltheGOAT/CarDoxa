import cardoxaLogo from "@/assets/cardoxa-logo.png";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { ref, isVisible } = useScrollAnimation();

  return (
    <footer
      ref={ref}
      className={`py-12 sm:py-16 px-4 sm:px-6 bg-card border-t border-border relative transition-all duration-700 ease-out ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
    >
      <div className="container">
        <div className="grid grid-cols-2 md:grid-cols-[2fr,1fr,1fr,1fr] gap-8 sm:gap-12 mb-12 sm:mb-16">
          <div className="col-span-2 md:col-span-1">
            <a href="/">
              <img
                src={cardoxaLogo}
                alt="CarDoxa"
                className="h-8 sm:h-10 md:h-12 w-auto mb-4 sm:mb-6"
                loading="lazy"
              />
            </a>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xs">
              Your trusted partner for vehicle history reports. We help you make informed decisions when buying used cars.
            </p>
          </div>

          {[
            {
              title: "Product",
              links: [
                { label: "Features", href: "#features" },
                { label: "Pricing", href: "#pricing" },
                { label: "API Access", href: "#" },
                { label: "Sample Report", href: "#" },
              ],
            },
            {
              title: "Company",
              links: [
                { label: "About Us", href: "/about" },
                { label: "Contact", href: "/contact" },
                { label: "Careers", href: "#" },
                { label: "Press", href: "#" },
              ],
            },
            {
              title: "Legal",
              links: [
                { label: "Privacy Policy", href: "#" },
                { label: "Terms of Service", href: "#" },
                { label: "Refund Policy", href: "#" },
              ],
            },
          ].map((col) => (
            <div key={col.title}>
              <h4 className="text-[10px] sm:text-[11px] font-semibold tracking-widest uppercase text-muted-foreground mb-3 sm:mb-5">
                {col.title}
              </h4>
              <ul className="space-y-2 sm:space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-6 sm:pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <p className="text-muted-foreground text-[10px] sm:text-xs">
            © {currentYear} CarDoxa. All rights reserved.
          </p>
          <p className="text-muted-foreground text-[10px] sm:text-xs">
            Made with care for car buyers everywhere
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
