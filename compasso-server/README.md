# Compasso link reader

Opens a song link for www.pvillar.com/compasso and returns only the music (chords, capo, tab numbers, or a MIDI, MusicXML or PDF file). It never returns the words of a song.

- `api/song`: chord and tab pages, MIDI, MusicXML and PDF links. No key needed.
- `api/page`: reads one page of sheet music. Off until both settings below exist.

Runs on Vercel. Project root directory: `compasso-server`.

| Setting | What it is |
|---|---|
| `ANTHROPIC_API_KEY` | Your key. Keep it only in Vercel. |
| `ACCESS_CODE` | A long word you make up, typed once in Compasso's Settings. |
| `ANTHROPIC_MODEL` | Optional. Default `claude-sonnet-5-6`. |

Test: `node test.mjs`
