import "@/index.css";

import { Button } from "@alpic-ai/ui/components/button";
import {
  CalendarDays,
  ExternalLink,
  MapPin,
  Music2,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useLayout, useOpenExternal } from "skybridge/web";
import { useCallTool, useToolInfo } from "@/helpers.js";

const examples = [
  {
    label: "Bicep - Glue",
    url: "https://open.spotify.com/track/3d9DChrdc6BOeFsbrZ3Is0?artist=bicep-glue",
  },
  {
    label: "Caribou - Never Come Back",
    url: "https://open.spotify.com/track/caribou-never-come-back",
  },
  {
    label: "SoundCloud club edit",
    url: "https://soundcloud.com/example/brat-hyperpop-club-classics",
  },
  {
    label: "RUFUS DU SOL - Innerbloom",
    url: "https://open.spotify.com/track/rufus-du-sol-innerbloom",
  },
];

const weights = [
  ["Artist graph", "artistSimilarity"],
  ["Genre tags", "genreSimilarity"],
  ["Lineup overlap", "lineupOverlap"],
  ["Tempo + mood", "tempoMoodMatch"],
  ["Location", "locationDateFit"],
  ["Confidence", "sourceConfidence"],
] as const;

export default function Onboarding() {
  const { theme } = useLayout();
  const openExternal = useOpenExternal();
  const { output } = useToolInfo<"start">();
  const { callTool, isPending, data } = useCallTool("find-music-events");
  const [trackUrl, setTrackUrl] = useState(output?.trackUrl ?? examples[0].url);
  const [city, setCity] = useState("Berlin");
  const [maxResults, setMaxResults] = useState(5);
  const [error, setError] = useState<string | null>(null);

  const result = data?.structuredContent;
  const bestEvent = result?.results[0];
  const activeTrack = result?.track;

  const modelTotal = useMemo(() => {
    if (!result?.model) {
      return 0;
    }

    return Object.values(result.model).reduce((sum, value) => sum + value, 0);
  }, [result]);

  const runSearch = async () => {
    setError(null);
    try {
      await callTool({
        trackUrl,
        city: city.trim() || undefined,
        maxResults,
      });
    } catch {
      setError("Paste a valid Spotify or SoundCloud URL to score events.");
    }
  };

  return (
    <main
      className={`${theme === "dark" ? "dark" : ""} min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50`}
    >
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-4 md:px-6">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section className="flex min-h-0 flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-teal-700 dark:text-teal-300">
                  Music to movement
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-normal text-zinc-950 dark:text-zinc-50 md:text-3xl">
                  Find dance floors from one song
                </h1>
              </div>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100">
                <Music2 className="size-5" />
              </div>
            </div>

            <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-300">
              Paste a Spotify or SoundCloud track. The prototype expands it into
              related artists, scene tags, tempo, mood, and then ranks events by
              how likely they are to feel right on a dance floor.
            </p>

            <div className="grid gap-3">
              <label className="grid gap-1.5 text-sm font-medium">
                Song link
                <input
                  value={trackUrl}
                  onChange={(event) => setTrackUrl(event.target.value)}
                  placeholder="https://open.spotify.com/track/..."
                  className="h-11 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-zinc-700 dark:bg-zinc-950"
                />
              </label>

              <div className="grid grid-cols-[1fr_8rem] gap-3">
                <label className="grid gap-1.5 text-sm font-medium">
                  City
                  <input
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Results
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={maxResults}
                    onChange={(event) =>
                      setMaxResults(Number(event.target.value))
                    }
                    className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </label>
              </div>

              <Button
                variant="cta"
                loading={isPending}
                icon={<Search />}
                onClick={runSearch}
                className="h-11 justify-center"
              >
                Score events
              </Button>

              {error ? (
                <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
                  {error}
                </p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Try a seed
              </p>
              <div className="flex flex-wrap gap-2">
                {examples.map((example) => (
                  <button
                    key={example.url}
                    type="button"
                    onClick={() => setTrackUrl(example.url)}
                    className="rounded-md border border-zinc-200 px-2.5 py-1.5 text-sm text-zinc-700 transition hover:border-teal-500 hover:text-teal-700 dark:border-zinc-800 dark:text-zinc-200 dark:hover:border-teal-400"
                  >
                    {example.label}
                  </button>
                ))}
              </div>
            </div>

            {activeTrack ? (
              <div
                data-llm={`Current seed: ${activeTrack.artist} - ${activeTrack.title}. Genres: ${activeTrack.genres.join(", ")}. Similar artists: ${activeTrack.similarArtists.join(", ")}.`}
                className="mt-auto rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Sparkles className="size-4 text-teal-600" />
                  Seed profile
                </div>
                <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-200">
                  {activeTrack.artist} - {activeTrack.title}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[
                    `${activeTrack.platform}`,
                    `${activeTrack.bpm} BPM`,
                    ...activeTrack.genres,
                    ...activeTrack.moods,
                  ].map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className="rounded-md bg-white px-2 py-1 text-xs text-zinc-600 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section className="grid min-h-[32rem] gap-4">
            {bestEvent ? (
              <article className="rounded-lg border border-teal-200 bg-white p-4 shadow-sm dark:border-teal-900 dark:bg-zinc-900">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-teal-700 dark:text-teal-300">
                      Best match
                    </p>
                    <h2 className="mt-1 text-xl font-semibold">
                      {bestEvent.name}
                    </h2>
                  </div>
                  <Score value={bestEvent.score} />
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-sm text-zinc-600 dark:text-zinc-300">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-4" />
                    {bestEvent.venue}, {bestEvent.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="size-4" />
                    {bestEvent.date} at {bestEvent.doors}
                  </span>
                </div>
                <div className="mt-4 grid gap-2">
                  {bestEvent.reasons.map((reason) => (
                    <p
                      key={reason}
                      className="rounded-md bg-teal-50 px-3 py-2 text-sm text-teal-900 dark:bg-teal-950 dark:text-teal-100"
                    >
                      {reason}
                    </p>
                  ))}
                </div>
              </article>
            ) : (
              <div className="flex min-h-[20rem] items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
                <div className="max-w-sm">
                  <SlidersHorizontal className="mx-auto size-8 text-teal-600" />
                  <h2 className="mt-3 text-lg font-semibold">
                    Your ranked events will land here
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
                    The first run uses fixture event data, but the scoring model
                    is structured for real Spotify, SoundCloud, Songkick,
                    Resident Advisor, or venue feeds.
                  </p>
                </div>
              </div>
            )}

            {result ? (
              <div className="grid gap-3">
                {result.results.map((event) => (
                  <article
                    key={event.id}
                    data-llm={`Event ${event.name} scored ${event.score}. Reasons: ${event.reasons.join(" ")}`}
                    className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{event.name}</h3>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                          {event.venue} · {event.city} · {event.date}
                        </p>
                      </div>
                      <Score value={event.score} compact />
                    </div>

                    <p className="mt-3 text-sm text-zinc-700 dark:text-zinc-200">
                      {event.artists.join(", ")}
                    </p>

                    <div className="mt-3 grid gap-2 md:grid-cols-2">
                      {weights.map(([label, key]) => (
                        <ScoreBar
                          key={key}
                          label={label}
                          value={event.scoreParts[key]}
                        />
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {[
                        ...event.genres,
                        `${event.bpmRange[0]}-${event.bpmRange[1]} BPM`,
                      ].map((tag, index) => (
                          <span
                            key={`${event.id}-${tag}-${index}`}
                            className="rounded-md bg-zinc-100 px-2 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                          >
                            {tag}
                          </span>
                        ))}
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </section>
        </div>

        {result ? (
          <section className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Scoring model</h2>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                  Weighted blend across artist graph, scene tags, lineup
                  evidence, tempo/mood, location, and source confidence.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openExternal(trackUrl)}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-sm transition hover:border-teal-500 hover:text-teal-700 dark:border-zinc-800"
              >
                <ExternalLink className="size-4" />
                Open seed
              </button>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {weights.map(([label, key]) => (
                <ScoreBar
                  key={key}
                  label={`${label} weight`}
                  value={modelTotal ? result.model[key] / modelTotal : 0}
                />
              ))}
            </div>
          </section>
        ) : null}
      </section>
    </main>
  );
}

function Score({ value, compact = false }: { value: number; compact?: boolean }) {
  return (
    <div
      className={`shrink-0 rounded-lg bg-zinc-950 text-center text-white dark:bg-zinc-50 dark:text-zinc-950 ${
        compact ? "px-2.5 py-1.5" : "px-3 py-2"
      }`}
    >
      <div className={compact ? "text-lg font-semibold" : "text-2xl font-semibold"}>
        {value}
      </div>
      <div className="text-[0.65rem] uppercase tracking-wide opacity-70">
        score
      </div>
    </div>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const percent = Math.round(value * 100);

  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-zinc-500 dark:text-zinc-400">{label}</span>
        <span className="font-medium text-zinc-700 dark:text-zinc-200">
          {percent}%
        </span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
        <div
          className="h-full rounded-full bg-teal-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
