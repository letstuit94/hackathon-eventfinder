export type Platform = "spotify" | "soundcloud" | "unknown";

export type MusicSignal = {
  platform: Platform;
  title: string;
  artist: string;
  genres: string[];
  similarArtists: string[];
  bpm: number;
  moods: string[];
  energy: number;
  danceability: number;
  sourceConfidence: number;
};

export type EventCandidate = {
  id: string;
  name: string;
  venue: string;
  city: string;
  date: string;
  doors: string;
  artists: string[];
  genres: string[];
  bpmRange: [number, number];
  moods: string[];
  energy: number;
  danceability: number;
  source: string;
};

export type ScoredEvent = EventCandidate & {
  score: number;
  scoreParts: {
    artistSimilarity: number;
    genreSimilarity: number;
    lineupOverlap: number;
    tempoMoodMatch: number;
    locationDateFit: number;
    sourceConfidence: number;
  };
  reasons: string[];
};

const knownSeeds: Array<MusicSignal & { aliases: string[] }> = [
  {
    platform: "spotify",
    title: "Glue",
    artist: "Bicep",
    aliases: ["bicep", "glue"],
    genres: ["breakbeat", "house", "melodic techno", "uk bass"],
    similarArtists: ["Overmono", "Four Tet", "Bonobo", "DJ Seinfeld"],
    bpm: 129,
    moods: ["euphoric", "nostalgic", "driving"],
    energy: 0.82,
    danceability: 0.78,
    sourceConfidence: 0.9,
  },
  {
    platform: "spotify",
    title: "Never Come Back",
    artist: "Caribou",
    aliases: ["caribou", "never come back", "dan snaith"],
    genres: ["indie dance", "house", "electronica"],
    similarArtists: ["Four Tet", "Daphni", "Floating Points", "Jamie xx"],
    bpm: 123,
    moods: ["warm", "hypnotic", "uplifting"],
    energy: 0.74,
    danceability: 0.81,
    sourceConfidence: 0.86,
  },
  {
    platform: "soundcloud",
    title: "Brat edits",
    artist: "Charli xcx adjacent",
    aliases: ["charli", "brat", "hyperpop", "club classics"],
    genres: ["hyperpop", "electroclash", "club pop"],
    similarArtists: ["A. G. Cook", "SOPHIE", "Shygirl", "COUCOU CHLOE"],
    bpm: 134,
    moods: ["brash", "sweaty", "chaotic"],
    energy: 0.92,
    danceability: 0.88,
    sourceConfidence: 0.78,
  },
  {
    platform: "spotify",
    title: "Innerbloom",
    artist: "RUFUS DU SOL",
    aliases: ["rufus", "rufus du sol", "innerbloom"],
    genres: ["melodic house", "progressive house", "indie electronic"],
    similarArtists: ["Ben Bohmer", "Jan Blomqvist", "Lane 8", "Monolink"],
    bpm: 122,
    moods: ["cinematic", "emotional", "sunset"],
    energy: 0.68,
    danceability: 0.72,
    sourceConfidence: 0.88,
  },
];

const eventCandidates: EventCandidate[] = [
  {
    id: "panorama-breaks",
    name: "Breaks in Bloom",
    venue: "Panorama Bar",
    city: "Berlin",
    date: "2026-06-06",
    doors: "23:59",
    artists: ["Overmono", "DJ Seinfeld", "TSHA", "Narciss"],
    genres: ["breakbeat", "house", "uk bass", "garage"],
    bpmRange: [124, 136],
    moods: ["euphoric", "driving", "sweaty"],
    energy: 0.86,
    danceability: 0.84,
    source: "Lineup and venue history",
  },
  {
    id: "about-blank-warm",
    name: "Garden Electronics",
    venue: "://about blank",
    city: "Berlin",
    date: "2026-06-14",
    doors: "16:00",
    artists: ["Daphni", "Floating Points", "Sedef Adasi", "Cinthie"],
    genres: ["house", "indie dance", "electronica", "disco"],
    bpmRange: [118, 128],
    moods: ["warm", "hypnotic", "uplifting"],
    energy: 0.73,
    danceability: 0.82,
    source: "Artist cluster and day-party format",
  },
  {
    id: "else-sunset",
    name: "Anjunadeep Open Air",
    venue: "Else",
    city: "Berlin",
    date: "2026-07-04",
    doors: "15:00",
    artists: ["Ben Bohmer", "Lane 8", "Nils Hoffmann", "Qrion"],
    genres: ["melodic house", "progressive house", "indie electronic"],
    bpmRange: [118, 126],
    moods: ["sunset", "cinematic", "emotional"],
    energy: 0.7,
    danceability: 0.76,
    source: "Label showcase and related artists",
  },
  {
    id: "trauma-hyper",
    name: "Club Crush: Pop Mutations",
    venue: "Trauma Bar und Kino",
    city: "Berlin",
    date: "2026-06-21",
    doors: "22:00",
    artists: ["Shygirl", "COUCOU CHLOE", "HorsegiirL", "Bambii"],
    genres: ["hyperpop", "club pop", "electroclash", "deconstructed club"],
    bpmRange: [128, 150],
    moods: ["brash", "chaotic", "sweaty"],
    energy: 0.94,
    danceability: 0.86,
    source: "Lineup overlap and SoundCloud tags",
  },
  {
    id: "robert-johnson",
    name: "Small Room, Big Feelings",
    venue: "Robert Johnson",
    city: "Frankfurt",
    date: "2026-06-12",
    doors: "23:00",
    artists: ["Four Tet", "Gerd Janson", "DJ Tennis", "Avalon Emerson"],
    genres: ["house", "electronica", "indie dance"],
    bpmRange: [120, 130],
    moods: ["hypnotic", "uplifting", "nostalgic"],
    energy: 0.78,
    danceability: 0.83,
    source: "Shared artist graph",
  },
  {
    id: "watergate-bass",
    name: "Bassline Weather",
    venue: "Watergate",
    city: "Berlin",
    date: "2026-06-28",
    doors: "23:00",
    artists: ["Bakey", "Interplanetary Criminal", "Y U QT", "Sally C"],
    genres: ["uk bass", "garage", "breakbeat", "house"],
    bpmRange: [128, 140],
    moods: ["driving", "sweaty", "playful"],
    energy: 0.88,
    danceability: 0.9,
    source: "Genre and BPM similarity",
  },
];

export function inferMusicSignal(trackUrl: string): MusicSignal {
  const url = trackUrl.trim();
  const lower = url.toLowerCase();
  const platform: Platform = lower.includes("spotify")
    ? "spotify"
    : lower.includes("soundcloud")
      ? "soundcloud"
      : "unknown";

  const match = knownSeeds.find((seed) =>
    seed.aliases.some((alias) => lower.includes(alias)),
  );

  if (match) {
    const { aliases: _aliases, ...signal } = match;
    return {
      ...signal,
      platform: platform === "unknown" ? signal.platform : platform,
    };
  }

  return {
    platform,
    title: platform === "soundcloud" ? "Pasted SoundCloud track" : "Pasted track",
    artist: "Unknown artist",
    genres:
      platform === "soundcloud"
        ? ["club", "electronic", "bass"]
        : ["dance", "house", "electronic"],
    similarArtists:
      platform === "soundcloud"
        ? ["Bambii", "Shygirl", "Sally C", "Y U QT"]
        : ["Four Tet", "Overmono", "Caribou", "Floating Points"],
    bpm: platform === "soundcloud" ? 132 : 124,
    moods:
      platform === "soundcloud"
        ? ["sweaty", "driving", "playful"]
        : ["warm", "hypnotic", "uplifting"],
    energy: platform === "soundcloud" ? 0.84 : 0.76,
    danceability: 0.8,
    sourceConfidence: 0.58,
  };
}

export function findMusicEvents({
  trackUrl,
  city,
  maxResults = 5,
}: {
  trackUrl: string;
  city?: string;
  maxResults?: number;
}) {
  const signal = inferMusicSignal(trackUrl);
  const results = eventCandidates
    .map((event) => scoreEvent(event, signal, city))
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, Math.min(maxResults, eventCandidates.length)));

  return {
    track: signal,
    results,
    model: {
      artistSimilarity: 0.35,
      genreSimilarity: 0.25,
      lineupOverlap: 0.15,
      tempoMoodMatch: 0.1,
      locationDateFit: 0.1,
      sourceConfidence: 0.05,
    },
  };
}

function scoreEvent(
  event: EventCandidate,
  signal: MusicSignal,
  city?: string,
): ScoredEvent {
  const artistSimilarity = ratioOverlap(signal.similarArtists, event.artists);
  const directArtist = event.artists.some((artist) =>
    sameText(artist, signal.artist),
  )
    ? 1
    : 0;
  const genreSimilarity = ratioOverlap(signal.genres, event.genres);
  const lineupOverlap = Math.max(artistSimilarity, directArtist);
  const tempo = scoreTempo(signal.bpm, event.bpmRange);
  const mood = ratioOverlap(signal.moods, event.moods);
  const texture = 1 - Math.min(1, Math.abs(signal.energy - event.energy));
  const dance = 1 - Math.min(1, Math.abs(signal.danceability - event.danceability));
  const tempoMoodMatch = average([tempo, mood, texture, dance]);
  const locationDateFit = city
    ? sameText(city, event.city)
      ? 1
      : 0.35
    : 0.75;
  const sourceConfidence = signal.sourceConfidence;

  const rawScore =
    artistSimilarity * 0.35 +
    genreSimilarity * 0.25 +
    lineupOverlap * 0.15 +
    tempoMoodMatch * 0.1 +
    locationDateFit * 0.1 +
    sourceConfidence * 0.05;

  const scoreParts = {
    artistSimilarity: round(artistSimilarity),
    genreSimilarity: round(genreSimilarity),
    lineupOverlap: round(lineupOverlap),
    tempoMoodMatch: round(tempoMoodMatch),
    locationDateFit: round(locationDateFit),
    sourceConfidence: round(sourceConfidence),
  };

  return {
    ...event,
    score: Math.round(rawScore * 100),
    scoreParts,
    reasons: buildReasons(event, signal, scoreParts),
  };
}

function buildReasons(
  event: EventCandidate,
  signal: MusicSignal,
  scoreParts: ScoredEvent["scoreParts"],
) {
  const reasons = [];
  const sharedArtists = overlap(signal.similarArtists, event.artists);
  const sharedGenres = overlap(signal.genres, event.genres);
  const sharedMoods = overlap(signal.moods, event.moods);

  if (sharedArtists.length > 0) {
    reasons.push(`Related artists on the lineup: ${sharedArtists.join(", ")}.`);
  }
  if (sharedGenres.length > 0) {
    reasons.push(`Shared scene tags: ${sharedGenres.join(", ")}.`);
  }
  if (sharedMoods.length > 0) {
    reasons.push(`Mood match: ${sharedMoods.join(", ")}.`);
  }
  if (signal.bpm >= event.bpmRange[0] && signal.bpm <= event.bpmRange[1]) {
    reasons.push(`BPM ${signal.bpm} sits inside the event range.`);
  }
  if (scoreParts.sourceConfidence >= 0.75) {
    reasons.push("High confidence seed from recognized artist or track metadata.");
  }

  return reasons.slice(0, 4);
}

function ratioOverlap(a: string[], b: string[]) {
  if (a.length === 0 || b.length === 0) {
    return 0;
  }

  return overlap(a, b).length / Math.min(a.length, b.length);
}

function overlap(a: string[], b: string[]) {
  return a.filter((left) => b.some((right) => sameText(left, right)));
}

function sameText(a: string, b: string) {
  return a.localeCompare(b, undefined, { sensitivity: "accent" }) === 0;
}

function scoreTempo(bpm: number, [min, max]: [number, number]) {
  if (bpm >= min && bpm <= max) {
    return 1;
  }

  const distance = bpm < min ? min - bpm : bpm - max;
  return Math.max(0, 1 - distance / 20);
}

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}
