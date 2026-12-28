"use client";

import { SECTION_DEFAULTS } from "@/lib/content/siteContent";
import { useSiteSection } from "@/lib/content/useSiteSection";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight, ChevronDown, LayoutDashboard } from "lucide-react";
import Logo from "@/components/shared/Logo";
import { AUTH_STATE_CHANGED_EVENT, getCurrentUserApi } from "@/lib/api/auth";
import { getMyBuilderApi } from "@/lib/api/builders";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { name: "Stories", href: "/stories" },
  { name: "Founder Drops", href: "/founder-drops" },
  { name: "Builders", href: "/builders" },
  { name: "Startups", href: "/startups" },
  { name: "Services", href: "/discover" },
  { name: "Events", href: "/events" },
];

const COMMUNITY_LINKS: Array<{
  name: string;
  href: string;
  desc: string;
  external?: boolean;
}> = [
  { name: "About The Lens", href: "/about", desc: "Mission & story" },
  { name: "Founder & CEO & Team", href: "/about#team", desc: "People and open roles" },
  {
    name: "Join Community",
    href: "/community",
    desc: "Community, events & updates",
  },
  {
    name: "WhatsApp Channel",
    href: "https://whatsapp.com/channel/0029Vb7U01g3LdQbdsk6lJ0d",
    desc: "New episodes & founder stories",
    external: true,
  },
  { name: "Submit a Story", href: "/submit", desc: "Pitch your build" },
  { name: "Contact Us", href: "/contact", desc: "Partnerships & press" },
];

const COMMUNITY_ROUTES = ["/about", "/community", "/submit", "/contact"];

function isRouteActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const navContent = useSiteSection("global.nav", SECTION_DEFAULTS["global.nav"]);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(false);
  const [viewer, setViewer] = useState<{ username: string | null } | null>(null);
  const [viewerLoaded, setViewerLoaded] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    let active = true;

    const syncViewer = async () => {
      const user = await getCurrentUserApi();
      if (!active) return;

      if (!user) {
        setViewer(null);
        setViewerLoaded(true);
        return;
      }

      const builder = await getMyBuilderApi().catch(() => null);
      if (!active) return;

      setViewer({ username: builder?.username ?? null });
      setViewerLoaded(true);
    };

    void syncViewer();
    const handleAuthChange = () => {
      void syncViewer();
    };
    window.addEventListener(AUTH_STATE_CHANGED_EVENT, handleAuthChange);

    return () => {
      active = false;
      window.removeEventListener(AUTH_STATE_CHANGED_EVENT, handleAuthChange);
    };
  }, [pathname]);

  useEffect(() => {
    setCommunityOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCommunityOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setCommunityOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isAuthPage = pathname === "/login" || pathname === "/signup" || pathname === "/links";
  if (isAuthPage) return null;

  const isCommunityActive = COMMUNITY_ROUTES.some((route) =>
    isRouteActive(pathname, route)
  );
  const profileHref = viewer?.username
    ? `/builders/${viewer.username}`
    : "/onboarding";

  return (
    <header
      className="lens-chrome-dark fixed left-0 right-0 top-3 z-50 flex h-[68px] items-center px-3 transition-all duration-300 sm:top-4 sm:h-[72px] sm:px-5"
    >
      <nav
        className={cn(
          "mx-auto flex h-full w-full max-w-[1240px] items-center justify-between rounded-full border border-white/10 bg-[#0A0F18]/92 px-4 backdrop-blur-xl sm:px-6 lg:px-7 xl:px-8",
          isScrolled
            ? "shadow-[0_24px_50px_-24px_rgba(0,0,0,0.85)]"
            : "shadow-[0_20px_45px_-24px_rgba(0,0,0,0.75)]"
        )}
      >
        <Logo variant="light" size="header" />

        <div
          className="hidden items-center gap-1 lg:flex xl:gap-2"
        >
          {NAV_LINKS.map((link) => {
            const isActive = isRouteActive(pathname, link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                data-analytics-label={`Nav: ${link.name}`}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative inline-flex min-h-11 items-center rounded-full px-2.5 py-1.5 font-sans text-sm font-medium tracking-[-0.01em] transition-all duration-200 xl:px-3",
                  isActive
                    ? "border border-sky-300/30 bg-sky-300/15 font-semibold text-sky-200"
                    : "text-white/75 hover:bg-white/[0.06] hover:text-white"
                )}
              >
                {link.name}
              </Link>
            );
          })}

          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setCommunityOpen(true)}
            onMouseLeave={() => setCommunityOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCommunityOpen((prev) => !prev)}
              aria-expanded={communityOpen}
              aria-haspopup="true"
              className={cn(
                "inline-flex min-h-11 items-center gap-1 rounded-full px-2.5 py-1.5 font-sans text-sm font-medium tracking-[-0.01em] transition-all duration-200 xl:px-3",
                isCommunityActive
                  ? "border border-sky-300/30 bg-sky-300/15 font-semibold text-sky-200"
                  : "text-white/75 hover:bg-white/[0.06] hover:text-white"
              )}
            >
              <span>Community</span>
              <ChevronDown
                className={cn(
                  "w-3.5 h-3.5 transition-transform duration-200",
                  communityOpen && "rotate-180"
                )}
              />
            </button>

            {communityOpen && (
              <div className="absolute left-0 top-full pt-2 w-64">
                <div
                  className="rounded-3xl border border-white/10 bg-[#101D2E]/98 p-2 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.6)] backdrop-blur-xl"
                >
                  {COMMUNITY_LINKS.map((item) => {
                    const active =
                      !item.external &&
                      isRouteActive(pathname, item.href.split("#")[0]);
                    const itemClass = cn(
                      "flex min-h-11 items-center justify-between rounded-2xl px-3.5 py-2.5 transition-colors",
                      active
                        ? "bg-tsl-blue/15 text-tsl-blue"
                        : "text-tsl-white hover:bg-tsl-surface-elevated"
                    );
                    const content = (
                      <>
                        <div>
                          <div className="font-sans text-sm font-semibold tracking-[-0.01em]">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-tsl-grey font-sans">
                            {item.desc}
                          </div>
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 text-tsl-grey" />
                      </>
                    );

                    if (item.external) {
                      return (
                        <a
                          key={item.name}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-analytics-label={item.name}
                          onClick={() => setCommunityOpen(false)}
                          className={itemClass}
                        >
                          {content}
                        </a>
                      );
                    }

                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setCommunityOpen(false)}
                        className={itemClass}
                      >
                        {content}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="hidden items-center gap-2 lg:flex xl:gap-3">
          {!viewerLoaded ? (
            <div
              aria-hidden="true"
              className="h-11 w-48 animate-pulse rounded-full bg-white/[0.08]"
            />
          ) : viewer ? (
            <>
              <Link
                href={profileHref}
                aria-current={
                  isRouteActive(pathname, profileHref) ? "page" : undefined
                }
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full px-2.5 py-1 font-sans text-sm font-medium tracking-[-0.01em] transition-colors duration-300 xl:px-3",
                  isRouteActive(pathname, profileHref)
                    ? "border border-sky-300/30 bg-sky-300/15 font-semibold text-sky-200"
                    : "text-white/70 hover:bg-white/[0.06] hover:text-white"
                )}
              >
                My Profile
              </Link>
              <Link
                href="/dashboard"
                aria-current={
                  isRouteActive(pathname, "/dashboard") ? "page" : undefined
                }
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[#BFE6FA] px-5 py-3 font-sans text-sm font-semibold tracking-[-0.01em] text-[#12202F] transition-colors duration-300 hover:bg-white"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-full px-2.5 py-1 font-sans text-sm font-medium tracking-[-0.01em] text-white/70 transition-colors duration-300 hover:bg-white/[0.06] hover:text-white"
              >
                Sign In
              </Link>
              <Link
                href={navContent.ctaHref || "/signup"}
                className="group inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[#BFE6FA] px-5 py-3 font-sans text-sm font-semibold tracking-[-0.01em] text-[#12202F] transition-colors duration-300 hover:bg-white"
              >
                {navContent.ctaLabel || "Join the Lens"}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={cn(
            "inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white hover:border-sky-300/40 hover:text-sky-200 lg:hidden"
          )}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
        </button>
      </nav>

      {mobileMenuOpen && (
        <div
          className="fixed inset-x-3 bottom-3 top-[92px] z-40 flex flex-col justify-between overflow-y-auto rounded-[2rem] border border-white/10 bg-[#0A0F18]/[0.98] px-6 py-8 shadow-[0_28px_60px_-28px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-all duration-300 sm:inset-x-5 sm:top-[96px] lg:hidden"
        >
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => {
              const isActive = isRouteActive(pathname, link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  data-analytics-label={`Mobile nav: ${link.name}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex min-h-11 items-center justify-between border-b border-white/[0.08] py-2 font-sans text-2xl font-semibold tracking-[-0.03em] transition-colors",
                    isActive ? "text-sky-200" : "text-white hover:text-sky-200"
                  )}
                >
                  <span>{link.name}</span>
                  <ArrowUpRight className="w-5 h-5 text-tsl-grey" />
                </Link>
              );
            })}

            <div className="pt-2">
              <p className="mb-3 font-sans text-sm font-semibold text-white/60">
                Community &amp; Team
              </p>
              <div className="grid grid-cols-2 gap-2">
                {COMMUNITY_LINKS.map((item) =>
                  item.external ? (
                    <a
                      key={item.name}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-analytics-label={item.name}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-11 items-center rounded-full border border-white/10 bg-white/[0.06] px-4 py-2.5 font-sans text-sm font-semibold text-white hover:border-sky-300/40 hover:text-sky-200"
                    >
                      {item.name}
                    </a>
                  ) : (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-11 items-center rounded-full border border-white/10 bg-white/[0.06] px-4 py-2.5 font-sans text-sm font-semibold text-white hover:border-sky-300/40 hover:text-sky-200"
                    >
                      {item.name}
                    </Link>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-6">
            {!viewerLoaded ? (
              <div
                aria-hidden="true"
                className="h-12 w-full animate-pulse rounded-full bg-white/[0.08]"
              />
            ) : viewer ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#BFE6FA] px-6 py-4 text-center font-sans text-sm font-semibold text-[#12202F] transition-colors duration-300 hover:bg-white"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Dashboard
                </Link>
                <Link
                  href={profileHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-white/15 bg-white/[0.06] px-6 py-3.5 text-center font-sans text-sm font-medium text-white/80 transition-colors duration-300 hover:border-white/40 hover:text-white"
                >
                  My Profile
                </Link>
              </>
            ) : (
              <>
                <Link
                  href={navContent.ctaHref || "/signup"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#BFE6FA] px-6 py-4 text-center font-sans text-sm font-semibold text-[#12202F] transition-colors duration-300 hover:bg-white"
                >
                  {navContent.ctaLabel || "Join the Lens"}
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-white/15 bg-white/[0.06] px-6 py-3.5 text-center font-sans text-sm font-medium text-white/80 transition-colors duration-300 hover:border-white/40 hover:text-white"
                >
                  Already building? Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
