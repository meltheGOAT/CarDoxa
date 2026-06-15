import Link from "next/link";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface NavLinkProps extends React.ComponentPropsWithoutRef<typeof Link> {
  activeClassName?: string;
}

const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(
  (
    {
      className,
      activeClassName,
      href,
      children,
      onClick,
      replace,
      scroll,
      prefetch,
      locale,
      target,
      rel,
      id,
      "aria-label": ariaLabel,
      ...rest
    },
    ref,
  ) => {
    // Only forward explicitly listed props to <Link>
    return (
      <Link
        ref={ref}
        href={href}
        className={cn(className)}
        onClick={onClick}
        replace={replace}
        scroll={scroll}
        prefetch={prefetch}
        locale={locale}
        target={target}
        rel={rel}
        id={id}
        aria-label={ariaLabel}
      >
        {children}
      </Link>
    );
  },
);

NavLink.displayName = "NavLink";

export { NavLink };
