import { siteOrigin } from "./site-origin";

export const loginUrl = (() => {
  const url = new URL("/login", "https://identity.insideedgehockey.com");
  url.searchParams.set("return_to", new URL("/myieht/dashboard", siteOrigin).href);
  return url.href;
})();
