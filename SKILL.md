# AI Music Generator

Generate music from text descriptions using MiniMax AI.

## Features

- Text-to-music generation
- Support for instrumental and song (with lyrics) modes
- Genre, tempo, mood, and instrument customization
- Vocal style selection (male, female, duet, harmonies)
- Auto-lyrics generation option

## Requirements

- Node.js >= 18
- MiniMax API key configured via `mmx auth login`

## Usage

### Start the server

```bash
cd music-gen-web
npm install
node server.js
```

### Open in browser

Navigate to `http://localhost:3002`

### Generate music

1. Enter a music description in the text area
2. Select "Pure Music" or "Song with Lyrics"
3. Optionally configure genre, instruments, tempo, mood
4. Click "Generate Music"
5. Wait for the music to be generated and play it

## Configuration

The server runs on port 3002 by default. To change, edit `server.js`.

## License

MIT
