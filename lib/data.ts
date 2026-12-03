/** Real response samples captured from the connectors (illustrative snapshots, not a live feed). */

export type ConnectorId = "instagram" | "youtube" | "linkedin" | "tiktok";

export interface Sample {
  id: ConnectorId;
  name: string;
  description: string;
  route: string;
  /** Command typed in the hero terminal. */
  cmd: string;
  /** Label shown in the explorer panel. */
  label: string;
  note: string;
  json: unknown;
}

export const SAMPLES: readonly Sample[] = [
  {
    id: "instagram",
    name: "Instagram",
    description: "Profile metadata + full post feed, anonymously.",
    route: "/v1/instagram/:username/posts",
    cmd: 'curl "localhost:3000/v1/instagram/kametolol/posts?limit=2"',
    label: "GET /v1/instagram/kametolol/posts?limit=2",
    note: "anon_grid · 200 · ~1.3 s · no session, no proxy",
    json: {
      username: "kametolol",
      profile: { followers: 401268, following: 368, posts: 35, fullName: "Kameto", source: "anon_user_info" },
      count: 2,
      posts: [
        {
          url: "https://www.instagram.com/p/DfpVTKbxkfX/",
          shortcode: "DfpVTKbxkfX",
          userPosted: "ez.store_officiel",
          description: "UNE CUSTOM À LA HAUTEUR DE MY CEO 🔥",
          hashtags: ["#ezstore", "#kameto", "#pokemon"],
          numComments: 15,
          datePosted: "2026-11-12T15:07:23.000Z",
          likes: 1995,
          photos: ["https://scontent.cdninstagram.com/...jpg"],
          type: "reel",
        },
      ],
      strategy: "anon_grid",
      source: "anon_grid",
      hasMore: true,
    },
  },
  {
    id: "youtube",
    name: "YouTube",
    description: "Channel stats, video feeds, search & transcripts, keyless.",
    route: "/v1/youtube/:handle/posts",
    cmd: 'curl "localhost:3000/v1/youtube/@mkbhd/posts?limit=2"',
    label: "GET /v1/youtube/@mkbhd/posts?limit=2",
    note: "innertube_browse · 200 · ~0.6 s · no Google API key",
    json: {
      handle: "@mkbhd",
      username: "mkbhd",
      profile: {
        channelId: "UCBJycsmduvYEL83R_U4JriQ",
        fullName: "Marques Brownlee",
        subscribers: 19800000,
        videosCount: 1692,
        views: 4582910440,
        isVerified: true,
        source: "innertube_browse",
      },
      count: 2,
      posts: [
        {
          url: "https://www.youtube.com/watch?v=dtp6b76pMak",
          shortcode: "dtp6b76pMak",
          videoId: "dtp6b76pMak",
          title: "The Truth About Local Open-Source Models!",
          userPosted: "mkbhd",
          views: 2418900,
          duration: "14:28",
          durationSeconds: 868,
          datePosted: "2026-11-18T16:00:00.000Z",
          photos: ["https://i.ytimg.com/vi/dtp6b76pMak/hqdefault.jpg"],
          type: "video",
        },
      ],
      strategy: "innertube_browse",
      source: "innertube_browse",
      hasMore: true,
    },
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    description: "Job search, company data, aggregate hiring signals.",
    route: "/v1/linkedin/jobs/search",
    cmd: 'curl "localhost:3000/v1/linkedin/jobs/search?keywords=python&location=France&limit=3"',
    label: "GET /v1/linkedin/jobs/search?keywords=python&location=France&limit=3",
    note: "jobs_guest · 200 · ~0.5 s · no personal data",
    json: {
      query: { keywords: "python", location: "France", start: 0 },
      count: 3,
      jobs: [
        {
          id: "4418974011",
          title: "Développeur Python Confirmé F/H",
          company: "ITrust",
          location: "Labège, Occitanie, France",
          city: "Labège",
          country: "France",
          datePosted: "2026-10-19",
          source: "jobs_guest",
        },
      ],
      nextStart: 10,
      hasMore: true,
      strategy: "jobs_guest",
      failures: [],
    },
  },
  {
    id: "tiktok",
    name: "TikTok",
    description: "Exact profile stats + latest posts, keyless via embed.",
    route: "/v1/tiktok/:username/posts",
    cmd: 'curl "localhost:3000/v1/tiktok/khaby.lame"',
    label: "GET /v1/tiktok/khaby.lame",
    note: "user_detail · 200 · exact counts · no session",
    json: {
      username: "khaby.lame",
      profileId: "127905465618821121",
      followers: 162912515,
      following: 82,
      posts: 1358,
      likes: 2693517927,
      fullName: "Khabane lame",
      isVerified: true,
      countryCode: null,
      createdAt: "2016-08-10T22:02:34.000Z",
      source: "user_detail",
    },
  },
];

export type RunId = "docker" | "node" | "check";

export const RUNS: Record<RunId, { label: string; code: string }> = {
  docker: {
    label: "Docker",
    code: `# 1. clone the connectors repository
$ git clone https://github.com/apieverything/connectors.git
$ cd connectors/socials/instagram

# 2. configure (optional for public data)
$ cp .env.example .env

# 3. run it
$ docker compose up -d

# 4. use it
$ curl "http://localhost:3000/v1/instagram/kametolol/posts?limit=12"`,
  },
  node: {
    label: "Node.js",
    code: `# Node.js 22+ / no Docker needed
$ git clone https://github.com/apieverything/connectors.git
$ cd connectors/socials/linkedin
$ npm install
$ cp .env.example .env

$ node --env-file=.env server.js

# in another terminal
$ curl "http://localhost:3000/v1/linkedin/jobs/search?keywords=python&location=France"`,
  },
  check: {
    label: "Verify",
    code: `# one script audits .env, starts every connector, exercises every route
$ cd connectors
$ ./scripts/demo.sh

# or check config only
$ ./scripts/demo.sh --audit-only

# 51 checks · 0 failures · secrets never printed
$ ./scripts/demo.sh --fast`,
  },
};

export const STATS = {
  connectors: 4,
  tests: 171,
  paidDependencies: 0,
} as const;
