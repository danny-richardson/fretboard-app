// Spotify API client with automatic token refresh

const SPOTIFY_BASE = 'https://api.spotify.com/v1';
const TOKEN_URL = 'https://accounts.spotify.com/api/token';

export async function getClientCredentialsToken(): Promise<string> {
  const credentials = Buffer.from(
    `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
  ).toString('base64');

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Spotify token error: ${res.status} — ${body}`);
  }
  const data = await res.json() as { access_token: string };
  return data.access_token;
}

export async function searchTracks(query: string, limit = 10) {
  const token = await getClientCredentialsToken();
  const url = `${SPOTIFY_BASE}/search?q=${encodeURIComponent(query)}&type=track&limit=${limit}&market=US`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Spotify search error: ${res.status} — ${body}`);
  }
  const data = await res.json() as { tracks: { items: SpotifyTrackRaw[] } };
  return data.tracks.items.map(formatTrack);
}

export async function getTrack(trackId: string) {
  const token = await getClientCredentialsToken();
  const res = await fetch(`${SPOTIFY_BASE}/tracks/${trackId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Spotify track error: ${res.status}`);
  const data = await res.json() as SpotifyTrackRaw;
  return formatTrack(data);
}

// Try to get audio features (requires quota extension from Spotify)
export async function getAudioFeatures(trackId: string) {
  const token = await getClientCredentialsToken();
  const res = await fetch(`${SPOTIFY_BASE}/audio-features/${trackId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null; // graceful fallback if quota not approved
  return res.json() as Promise<SpotifyAudioFeatures>;
}

// Key integer (0-11) + mode (0=minor, 1=major) → readable string
const KEY_MAP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export function parseSpotifyKey(key: number, mode: number): string {
  if (key === -1) return 'Unknown';
  return `${KEY_MAP[key]} ${mode === 1 ? 'Major' : 'Minor'}`;
}

interface SpotifyTrackRaw {
  id: string;
  name: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string }[] };
  duration_ms: number;
}

interface SpotifyAudioFeatures {
  tempo: number;
  key: number;
  mode: number;
  time_signature: number;
  energy: number;
  valence: number;
}

function formatTrack(track: SpotifyTrackRaw) {
  return {
    spotifyTrackId: track.id,
    title: track.name,
    artist: track.artists.map((a) => a.name).join(', '),
    album: track.album.name,
    albumArtUrl: track.album.images[0]?.url ?? '',
    durationMs: track.duration_ms,
  };
}
