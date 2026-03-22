import Anthropic from '@anthropic-ai/sdk';
import type { SongDNA } from '@fretboard/types';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface SongContext {
  title: string;
  artist: string;
  key?: string;
  mode?: string;
  bpm?: number;
  timeSignature?: string;
  energy?: number;
  valence?: number;
}

export async function generateSongDNA(ctx: SongContext): Promise<SongDNA> {
  const hasSpotifyData = ctx.key && ctx.bpm;

  const spotifySection = hasSpotifyData
    ? `SONG DATA (factual, from Spotify):
- Key: ${ctx.key}
- BPM: ${ctx.bpm}
- Time Signature: ${ctx.timeSignature ?? '4/4'}
- Energy: ${ctx.energy?.toFixed(2) ?? 'unknown'}/1.0
- Valence: ${ctx.valence?.toFixed(2) ?? 'unknown'}/1.0`
    : `NOTE: Spotify audio data unavailable. Estimate key and BPM based on your knowledge of this song, but clearly mark estimates with "(estimated)".`;

  const prompt = `You are an expert music theorist and guitar educator analyzing songs for a guitar learning app.

Song: "${ctx.title}" by ${ctx.artist}

${spotifySection}

Generate a Song DNA analysis. Be musically accurate. Do not invent chord names or theory terms not supported by available data. If uncertain, say so.

Return ONLY valid JSON:
{
  "blueprint": {
    "keyExplained": "Plain-English explanation of the key and why chords work together",
    "structure": ["Intro", "Verse", "Chorus", "..."],
    "chordFunctions": { "G": "I (tonic)", "Em": "vi (relative minor)" },
    "moodAnalysis": "2-3 sentences on the emotional character"
  },
  "fingerprints": [
    {
      "technique": "Name of technique",
      "description": "What it is and how it appears in this specific song",
      "artistContext": "How this artist uses it across their catalog"
    }
  ],
  "connections": [
    {
      "description": "Cross-song pattern reference",
      "songs": ["Song Title — Artist"]
    }
  ]
}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1500,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  return JSON.parse(text.replace(/```json|```/g, '').trim()) as SongDNA;
}

interface UserStats {
  level: number;
  totalXp: number;
}

export async function generateRoadmap(
  library: SongContext[],
  userStats: UserStats,
): Promise<{ songTitle: string; artist: string; reasoning: string; skillPath: string }[]> {
  const songList = library.map((s) => `- "${s.title}" by ${s.artist} (key: ${s.key ?? 'unknown'}, BPM: ${s.bpm ?? 'unknown'})`).join('\n');

  const prompt = `You are a guitar teacher recommending the next 5 songs for a student to learn.

Student level: ${userStats.level}, Total XP: ${userStats.totalXp}

Songs already in their library:
${songList || '(empty library)'}

Recommend 5 songs that would logically extend their skills. Consider technical progression, key relationships, and musical diversity.

Return ONLY valid JSON array:
[
  {
    "songTitle": "Song Title",
    "artist": "Artist Name",
    "reasoning": "1-2 sentences on why this song is the right next step",
    "skillPath": "Fingerpicking | Soloing | Chord Vocabulary | Theory | Rhythm"
  }
]`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '[]';
  return JSON.parse(text.replace(/```json|```/g, '').trim());
}
