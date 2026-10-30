export function legacyDestination(path: string) {
  const lower = path.toLowerCase();
  if (lower === "/about") return "/about";
  if (lower === "/coach") return "/coaches";
  if (lower.startsWith("/coach/")) return "/coaches/" + lower.split("/").at(-1);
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
      ["prospect", "prospects"],
      ["4-on-4", "4-on-4"],
      ["elite", "elite-camps"],
    ];
    return entries.find(([needle]) => name.includes(needle))?.[1]
      ? "/programs/" + entries.find(([needle]) => name.includes(needle))![1]
      : "/programs";
  }
  return null;
}
