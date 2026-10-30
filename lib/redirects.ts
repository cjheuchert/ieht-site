export function legacyDestination(path: string) {
  const lower = path.toLowerCase();
  if (lower === "/about") return "/about";
  if (lower === "/coach") return "/coaches";
  if (lower.startsWith("/coach/")) {
    let name = lower.split("/").at(-1) || "";
    try {
      name = decodeURIComponent(name);
    } catch {
      return "/coaches";
    }
    return "/coaches/" + name.replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  }
  if (lower === "/blogs") return "/blog";
  if (lower === "/contact") return "/contact";
  if (/^\/(fall|winter|spring|summer)$/.test(lower))
    return "/programs?season=" + lower.slice(1);
  if (lower.startsWith("/program/")) {
    const name = lower.split("/").at(-1) || "";
    const entries: [string, string][] = [
      ["rascal", "little-rascals"],
      ["power-skat", "power-skating"],
      ["dekes", "dekes-and-dangles"],
      ["battle", "battle-and-compete"],
      ["defence", "defence-skills"],
      ["body-check", "body-checking"],
      ["jr-steel", "jr-steelers"],
      ["girls-prospect", "girls-prospects"],
      ["prospect", "prospects"],
      ["4-on-4", "4-on-4"],
      ["elite", "elite-camps"],
      ["pond", "pond-hockey"],
      ["pat-quinn", "pat-quinn-classic"],
      ["legends", "adult-hockey-development"],
      ["semiprivate", "semi-private-training"],
      ["semi-private", "semi-private-training"],
      ["xmas-3", "christmas-3-on-3"],
      ["xmas-break", "christmas-break-camps"],
    ];
    return entries.find(([needle]) => name.includes(needle))?.[1]
      ? "/programs/" + entries.find(([needle]) => name.includes(needle))![1]
      : "/programs";
  }
  return null;
}
