import { McpServer } from "skybridge/server";
import { z } from "zod";
import { findMusicEvents } from "./music-events.js";

const appOrigin = "https://major-crews-help-205.alpic.dev";
const resourceDomains = [
  appOrigin,
  "https://fonts.googleapis.com",
  "https://fonts.gstatic.com",
];
const connectDomains = [appOrigin];
const redirectDomains = ["https://docs.skybridge.tech"];

const trackSchema = {
  platform: z.enum(["spotify", "soundcloud", "unknown"]),
  title: z.string(),
  artist: z.string(),
  genres: z.array(z.string()),
  similarArtists: z.array(z.string()),
  bpm: z.number(),
  moods: z.array(z.string()),
  energy: z.number(),
  danceability: z.number(),
  sourceConfidence: z.number(),
};

const eventSchema = {
  id: z.string(),
  name: z.string(),
  venue: z.string(),
  city: z.string(),
  date: z.string(),
  doors: z.string(),
  artists: z.array(z.string()),
  genres: z.array(z.string()),
  bpmRange: z.tuple([z.number(), z.number()]),
  moods: z.array(z.string()),
  energy: z.number(),
  danceability: z.number(),
  source: z.string(),
  score: z.number(),
  scoreParts: z.object({
    artistSimilarity: z.number(),
    genreSimilarity: z.number(),
    lineupOverlap: z.number(),
    tempoMoodMatch: z.number(),
    locationDateFit: z.number(),
    sourceConfidence: z.number(),
  }),
  reasons: z.array(z.string()),
};

const server = new McpServer(
  {
    name: "alpic-openai-app",
    version: "0.0.1",
  },
  { capabilities: {} },
)
  .registerTool(
    {
      name: "start",
      description: "Open the music event finder",
      inputSchema: {
        trackUrl: z
          .string()
          .optional()
          .describe("Optional Spotify or SoundCloud track URL to prefill."),
      },
      outputSchema: {
        trackUrl: z
          .string()
          .optional()
          .describe("The prefilled Spotify or SoundCloud track URL."),
      },
      annotations: {
        title: "Open music event finder",
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
      _meta: {
        "openai/widgetAccessible": true,
        "openai/toolInvocation/invoking": "Opening the music event finder…",
        "openai/toolInvocation/invoked": "Music event finder ready.",
      },
      view: {
        component: "onboarding",
        // Replace with the URL your widget will be served from in production.
        domain: "https://skybridge.tech",
        description: "Music event finder",
        csp: {
          resourceDomains: [
            "https://fonts.googleapis.com",
            "https://fonts.gstatic.com",
          ],
          redirectDomains,
        },
        _meta: {
          "openai/widgetCSP": {
            resource_domains: resourceDomains,
            connect_domains: connectDomains,
            redirect_domains: redirectDomains,
          },
          ui: {
            description: "Music event finder",
            domain: "https://skybridge.tech",
            csp: {
              resourceDomains,
              connectDomains,
              redirectDomains,
            },
          },
        },
      },
    },
    async ({ trackUrl }) => {
      return {
        structuredContent: { trackUrl },
        content: [
          {
            type: "text",
            text: "Paste a Spotify or SoundCloud song link to find dance events with matching artists, genres, tempo, and mood.",
          },
        ],
        isError: false,
      };
    },
  )
  .registerTool(
    {
      name: "find-music-events",
      description:
        "Score and rank events where a Spotify or SoundCloud track, artist, or similar music can be heard and danced to.",
      inputSchema: {
        trackUrl: z.string().url().describe("A Spotify or SoundCloud track URL."),
        city: z
          .string()
          .optional()
          .describe("Optional city preference for event scoring."),
        maxResults: z
          .number()
          .int()
          .min(1)
          .max(6)
          .optional()
          .describe("Maximum number of events to return."),
      },
      outputSchema: {
        track: z.object(trackSchema),
        results: z.array(z.object(eventSchema)),
        model: z.object({
          artistSimilarity: z.number(),
          genreSimilarity: z.number(),
          lineupOverlap: z.number(),
          tempoMoodMatch: z.number(),
          locationDateFit: z.number(),
          sourceConfidence: z.number(),
        }),
      },
      annotations: {
        title: "Find matching music events",
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
      _meta: {
        "openai/toolInvocation/invoking": "Scoring nearby music events…",
        "openai/toolInvocation/invoked": "Music events ranked.",
      },
    },
    async ({ trackUrl, city, maxResults }) => {
      const structuredContent = findMusicEvents({
        trackUrl,
        city,
        maxResults,
      });

      return {
        structuredContent,
        content: [
          {
            type: "text",
            text: `Ranked ${structuredContent.results.length} events for ${structuredContent.track.artist} - ${structuredContent.track.title}.`,
          },
        ],
        isError: false,
      };
    },
  );

if (process.env.NODE_ENV === "production") {
  const { default: manifest } = await import("./vite-manifest.js");
  server.setViteManifest(manifest);
}

export default await server.run();

export type AppType = typeof server;
