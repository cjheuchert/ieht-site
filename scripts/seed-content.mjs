import docs from "./seed-pages.json" with { type: "json" };
import postgres from "postgres";
const sql = postgres(process.env.POSTGRES_URL, {
  ssl: "require",
  prepare: false,
  max: 1,
});
const programs = [
  [
    "pond-hockey",
    "Pond Hockey",
    "Leagues & game play",
    "Enjoy time playing the game in a coached hockey environment.",
  ],
  [
    "pat-quinn-classic",
    "Pat Quinn Classic",
    "Tournaments",
    "Explore Inside Edge’s Pat Quinn Classic information and upcoming offerings.",
  ],
  [
    "adult-hockey-development",
    "Legends Adult Hockey Development",
    "Adult development",
    "Keep learning and enjoying the game with hockey development for adults.",
  ],
  [
    "semi-private-training",
    "Semi-Private Training",
    "Small-group training",
    "Explore small-group opportunities to work on your game.",
  ],
  [
    "girls-prospects",
    "Girls Prospects Hockey",
    "Player development",
    "Explore girls’ hockey development opportunities through Inside Edge.",
  ],
  [
    "christmas-3-on-3",
    "Christmas 3 on 3",
    "Leagues & game play",
    "Make time for hockey over the winter break with 3 on 3 game play.",
  ],
  [
    "christmas-break-camps",
    "Christmas Break Camps",
    "Camps",
    "Keep your player active on the ice with winter-break training opportunities.",
  ],
  [
    "little-rascals",
    "Little Rascals",
    "Learn to play",
    "A fun, supportive introduction to hockey. Build confidence with skating, puck skills, games, and players learning at a similar level.",
  ],
  [
    "power-skating",
    "Power Skating & Edge Control",
    "Skating",
    "Find more confidence on your edges. Develop balance, stride efficiency, acceleration, and the skating foundations that support your game.",
  ],
  [
    "dekes-and-dangles",
    "Dekes & Dangles",
    "Skill development",
    "Get comfortable with the puck. Develop puck control, creativity, and the confidence to try something new.",
  ],
  [
    "battle-and-compete",
    "Battle & Compete",
    "Skill development",
    "Bring your skills into game situations. Practise competing for the puck and making decisions under pressure.",
  ],
  [
    "defence-skills",
    "Defence Skills",
    "Position development",
    "Work on the skating, puck skills, and decisions that help defenders play with confidence.",
  ],
  [
    "body-checking",
    "Body Checking",
    "Skill development",
    "Develop an understanding of body contact and checking technique in a coached training environment.",
  ],
  [
    "jr-steelers",
    "Jr. Steelers",
    "Player development",
    "Explore the Jr. Steelers development pathway and find the right next step for your player.",
  ],
  [
    "prospects",
    "Prospects",
    "Player development",
    "Keep building your game with the Prospects development pathway.",
  ],
  [
    "4-on-4",
    "4 on 4 Hockey",
    "Leagues & game play",
    "More room to move, more opportunities with the puck, and plenty of time playing the game.",
  ],
  [
    "elite-camps",
    "Elite Camps",
    "Camps",
    "Focused training opportunities for players ready to keep developing their game.",
  ],
];

try {
  await sql.begin(async (tx) => {
    const [site] = await tx`select id from sitegovern.sites where slug='ieht'`;
    for (const [slug, name, category, summary] of programs)
      await tx`insert into registrations.programs(slug,name,category,summary,status) values(${slug},${name},${category},${summary},'published') on conflict(slug) do nothing`;
    for (const d of docs) {
      const page = tx.json(d.puck_data);
      await tx`insert into site_ieht.documents(site_id,kind,slug,title,description,puck_data,published_title,published_description,published_puck_data,published_at) values(${site.id},${d.kind},${d.slug},${d.title},${d.description},${page},${d.title},${d.description},${page},clock_timestamp()) on conflict(site_id,kind,slug) do nothing`;
    }
    const navigation = tx.json([
      { label: "Programs", url: "/programs" },
      { label: "Our story", url: "/about" },
      { label: "Our coaches", url: "/coaches" },
      { label: "News", url: "/blog" },
      { label: "Contact", url: "/contact" },
    ]);
    await tx`update site_ieht.settings set navigation=${navigation},published_navigation=${navigation},footer='Your hockey family, at every level of the game.',published_footer='Your hockey family, at every level of the game.',published_contact_email=contact_email,published_phone=phone where site_id=${site.id} and published_navigation is null`;
    console.log(
      "Seeded program families and editable public content. No dates, offerings, prices, or enrolments invented.",
    );
  });
} finally {
  await sql.end();
}
