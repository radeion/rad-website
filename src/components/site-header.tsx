import Image from "next/image";
import Link from "next/link";
import { MobileMenu, type MenuItem } from "@/components/mobile-menu";
import { ThemeToggle } from "@/components/theme-toggle";

import site from "@/data/site.json";

const productLinks = site.products.map(({ name, slug }) => ({
  label: name,
  href: `/products/${slug}`,
}));
const solutionLinks = site.solutions.map(({ name, slug }) => ({
  label: name,
  href: `/solutions/${slug}`,
}));
const resourceLinks = [
  { label: "Resource center", href: "/resources" },
  { label: "Security", href: "/security" },
  { label: "Privacy", href: "/privacy" },
];
const companyLinks = [
  { label: "Company overview", href: "/company" },
  { label: "Contact", href: "/company#contact" },
  { label: "Request demo", href: "/demo" },
];

const mobileGroups = [
  { title: "Products", href: "/products", items: productLinks },
  { title: "Solutions", href: "/solutions", items: solutionLinks },
  { title: "Resources", href: "/resources", items: resourceLinks },
  { title: "Company", href: "/company", items: companyLinks },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <Link
          href="/"
          className="flex items-center gap-3"
          aria-label="Radeion home"
        >
          <Image
            src="/radeion-wordmark.png"
            alt="Radeion.ai logo"
            width={255}
            height={58}
            priority
            className="theme-logo h-8 w-auto object-contain sm:h-10"
          />
        </Link>

        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Main navigation"
        >
          <Link className="nav-trigger" href="/">
            Home
          </Link>

          <div className="nav-group">
            <Link className="nav-trigger" href="/products">
              Products <span aria-hidden>▾</span>
            </Link>
            <MegaMenu
              title="Products"
              kicker="Intelligence modules"
              items={productLinks}
            />
          </div>

          <div className="nav-group">
            <Link className="nav-trigger" href="/solutions">
              Solutions <span aria-hidden>▾</span>
            </Link>
            <MegaMenu
              title="Solutions"
              kicker="By organization"
              items={solutionLinks}
            />
          </div>

          <div className="nav-group">
            <Link className="nav-trigger" href="/resources">
              Resources <span aria-hidden>▾</span>
            </Link>
            <MegaMenu
              title="Resources"
              kicker="Research and trust"
              items={resourceLinks}
            />
          </div>

          <div className="nav-group">
            <Link className="nav-trigger" href="/company">
              Company <span aria-hidden>▾</span>
            </Link>
            <MegaMenu
              title="Company"
              kicker="About Radeion"
              items={companyLinks}
            />
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link className="button-primary hidden sm:inline-flex" href="/demo">
            Request demo
          </Link>
          <MobileMenu groups={mobileGroups} />
        </div>
      </div>
    </header>
  );
}

function MegaMenu({
  title,
  kicker,
  items,
}: {
  title: string;
  kicker: string;
  items: MenuItem[];
}) {
  return (
    <div className="mega-menu">
      <div className="mega-menu-inner">
        <div className="mega-menu-panel">
          <p className="eyebrow">{kicker}</p>
          <p className="mt-3 text-2xl font-black">{title}</p>
        </div>
        <div className="mega-menu-links">
          {items.map((item) => (
            <Link className="mega-menu-link" href={item.href} key={item.href}>
              <span className="font-black">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
