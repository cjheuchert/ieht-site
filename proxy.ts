import { NextRequest, NextResponse } from "next/server";
import { legacyDestination } from "./lib/redirects";
export function proxy(request: NextRequest) {
  const host = request.headers.get("host")?.toLowerCase().split(":")[0],
    url = request.nextUrl.clone();
  const target = legacyDestination(url.pathname);
  if (target && target !== url.pathname + url.search) {
    const destination = new URL(target, url);
    if (
      destination.pathname !== url.pathname ||
      destination.search !== url.search
    ) {
      if (
        host === "insideedgehockey.com" ||
        host === "www.insideedgehockey.com"
      ) {
        destination.host = "www.insideedgehockey.com";
        destination.port = "";
        destination.protocol = "https:";
      }
      return NextResponse.redirect(destination, 308);
    }
  }
  if (
    host === "insideedgehockey.com" ||
    (host === "www.insideedgehockey.com" &&
      (request.headers.get("x-forwarded-proto") ||
        url.protocol.replace(":", "")) === "http")
  ) {
    url.host = "www.insideedgehockey.com";
    url.port = "";
    url.protocol = "https:";
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.png|.*\\.(?:png|jpg|jpeg|webp|svg|css|js|woff2)$).*)",
  ],
};
