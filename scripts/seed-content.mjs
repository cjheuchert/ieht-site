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
const docs = [
  {
    kind: "page",
    slug: "home",
    title: "Your next chapter starts on the ice.",
    description: "Inside Edge Hockey Training",
    blocks: [
      {
        type: "hero",
        heading: "Find your edge.\nLove the game.",
        body: "From first strides to the next level. Hockey development that builds skills, confidence, and a lifelong love for the game.",
        url: "/images/on-ice.jpg",
        alt: "Inside Edge hockey players and coaches on the ice",
      },
      { type: "programs", heading: "Every player has a next step." },
      {
        type: "text",
        heading: "More than a hockey school. Your hockey family.",
        body: "Inside Edge has been part of the Lower Mainland hockey community since 2003. We bring players together to learn, work hard, make friends, and enjoy their time on the ice.\n\nWherever your player is starting, we’ll help you find the right next step.",
      },
      { type: "cta", label: "Meet the coaching team", url: "/coaches" },
    ],
  },
  {
    kind: "page",
    slug: "about",
    title: "Your hockey family. Since 2003.",
    description:
      "A place to build your game, grow your confidence, and feel part of a team.",
    blocks: [
      {
        type: "text",
        heading: "Room to learn. Reasons to smile.",
        body: "We believe development starts with a positive experience. Our programs help players practise new skills, find their confidence, and enjoy the game alongside other players.\n\nFrom learning to play to focused skill development, Inside Edge offers pathways for different stages of the hockey journey.",
      },
      { type: "cta", label: "Find your program", url: "/programs" },
    ],
  },
  {
    kind: "page",
    slug: "contact",
    title: "Let’s talk hockey.",
    description:
      "Need help choosing a program or finding the right level? We’re here to help.",
    blocks: [
      {
        type: "text",
        heading: "Get in touch.",
        body: "Email: info@insideedgehockey.com\nPhone: 604-861-7741\nOffice: 2300 Rocket Way, Coquitlam, BC, V3K 6Z2\n\nProgram venues vary. Check the location listed on your offering before heading to the rink.",
      },
      { type: "cta", label: "Explore programs", url: "/programs" },
    ],
  },
  ...[
    ["courtenay-falk", "Courtenay Falk", "Power skating coach"],
    ["joe-saloustros", "Joe Saloustros", "Cofounder / Instructor"],
    ["kurt-dalphond", "Kurt Dalphond", "Cofounder / Instructor"],
    ["mike-di-stefano", "Mike Di Stefano", "Inside Edge coaching team"],
    ["ryan-bremner", "Ryan Bremner", "Owner / Instructor"],
  ].map(([slug, title, description]) => ({
    kind: "coach",
    slug,
    title,
    description,
    blocks: [
      {
        type: "text",
        heading: "Meet " + title,
        body: "Part of the Inside Edge coaching team. Contact us to learn more about current coaching assignments and programs.",
      },
      { type: "cta", label: "Explore programs", url: "/programs" },
    ],
  })),
];
try {
  await sql.begin(async (tx) => {
    const [site] = await tx`select id from sitegovern.sites where slug='ieht'`;
    for (const [slug, name, category, summary] of programs)
      await tx`insert into registrations.programs(slug,name,category,summary,status) values(${slug},${name},${category},${summary},'published') on conflict(slug) do nothing`;
    for (const d of docs) {
      const blocks = tx.json(d.blocks);
      await tx`insert into site_ieht.documents(site_id,kind,slug,title,description,blocks,published_title,published_description,published_blocks,published_at) values(${site.id},${d.kind},${d.slug},${d.title},${d.description},${blocks},${d.title},${d.description},${blocks},clock_timestamp()) on conflict(site_id,kind,slug) do nothing`;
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
