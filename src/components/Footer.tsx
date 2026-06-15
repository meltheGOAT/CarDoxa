"use client";

import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "react-i18next";

const Footer = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const { ref, isVisible } = useScrollAnimation();
  const router = useRouter();
  const pathname = usePathname();

  // Handle hash links from any page
  const handleHashClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      if (pathname === "/") {
        const el = document.querySelector(href);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      } else {
        router.push("/" + href);
      }
    }
    // For regular page links (e.g. /about), the <Link> component handles it
  };

  const footerColumns = [
    {
      title: t("footer.sections.product"),
      links: [
        { label: t("footer.links.features"), href: "#features" },
        { label: t("footer.links.pricing"), href: "#pricing" },
        { label: t("footer.links.howitworks"), href: "#how-it-works" },
        { label: t("footer.links.faq"), href: "#faq" },
      ],
    },
    {
      title: t("footer.sections.company"),
      links: [
        { label: t("footer.links.aboutus"), href: "/about" },
        { label: t("footer.links.contact"), href: "/contact" },
      ],
    },
    {
      title: t("footer.sections.legal"),
      links: [
        { label: t("footer.links.privacypolicy"), href: "/privacy" },
        { label: t("footer.links.termsofservice"), href: "/terms" },
      ],
    },
  ];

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
            <Link href="/">
              <img
                src="/CarDoxa256.png"
                alt="CarDoxa"
                className="h-14 sm:h-16 md:h-20 w-auto mb-4 sm:mb-6"
                loading="lazy"
              />
            </Link>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xs">
              {t("footer.description")}
            </p>
          </div>

          {footerColumns.map((col) => (
            <div key={col.title}>
              <h4 className="text-[10px] sm:text-[11px] font-semibold tracking-widest uppercase text-muted-foreground mb-3 sm:mb-5">
                {col.title}
              </h4>
              <ul className="space-y-2 sm:space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("#") ? (
                      <a
                        href={link.href}
                        onClick={(e) => handleHashClick(e, link.href)}
                        className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-6 sm:pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <p className="text-muted-foreground text-[10px] sm:text-xs">
            © {currentYear} CarDoxa. {t("footer.allRightsReserved")}
          </p>
          <p className="text-muted-foreground text-[10px] sm:text-xs">
            {t("footer.madeWithCare")}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
