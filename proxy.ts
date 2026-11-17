import { NextRequest, NextResponse } from "next/server";
import { legacyDestination } from "./lib/redirects";
import { siteOrigin } from "./lib/site-origin";

export function proxy(request: NextRequest) {
  const host = request.headers.get("host")?.toLowerCase().split(":")[0];
  const url = request.nextUrl;
  const isStagingHost = (host ?? url.hostname) === siteOrigin.hostname;
  const origin = isStagingHost ? siteOrigin : url;
  const target = legacyDestination(url.pathname);
  if (target && target !== url.pathname + url.search) {
    const destination = new URL(target, origin);
    if (
      destination.pathname !== url.pathname ||
      destination.search !== url.search
    ) {
      return NextResponse.redirect(destination, 308);
    }
  }
  if (
    isStagingHost &&
    (request.headers.get("x-forwarded-proto") ||
      url.protocol.replace(":", "")) === "http"
  ) {
    const destination = new URL(siteOrigin);
    destination.pathname = url.pathname;
    destination.search = url.search;
    return NextResponse.redirect(destination, 308);
  }
  return NextResponse.next();
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.png|.*\\.(?:png|jpg|jpeg|webp|svg|css|js|woff2)$).*)",
  ],
};
