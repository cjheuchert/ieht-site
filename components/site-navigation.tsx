"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type NavigationItem = { label: string; url: string };
export function SiteNavigation({ items }: { items: NavigationItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="menu-toggle" aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(!open)}>
        {open ? "Close menu" : "Menu"}
      </button>
      <nav id="site-navigation" className={`main-nav${open ? " is-open" : ""}`} aria-label="Main navigation">
        {[{ label: "Home", url: "/" }, ...items.filter(item => item.url !== "/")].map(item => {
          const active = item.url === "/" ? pathname === "/" : pathname === item.url || pathname.startsWith(item.url + "/");
          return <Link key={item.url} href={item.url} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}>{item.label}</Link>;
        })}
        <a className="mobile-account" href="https://register.insideedgehockey.com">Player login</a>
      </nav>
    </>
  );
}
