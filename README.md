# AI Music Therapy

Reads your facial expression through the webcam and plays music to match it. Everything runs in the browser, so no video leaves your device.

**[Try the live demo](https://ai-music-therapy.vercel.app/)** (needs a camera)

Final-year project, B.Tech Computer Science, KIIT.

## How it works

1. `face-api.js` finds the face in each video frame
2. A small neural network scores seven expressions: happy, sad, angry, neutral, surprised, fearful and disgusted
3. When the strongest one changes, the page switches the song and the background
4. A chart keeps count of the moods it has seen

## Built with

HTML, CSS and JavaScript, `face-api.js` with models stored in the repository, Chart.js, deployed on Vercel.

## Run it

```bash
git clone https://github.com/Shubhi-glitch/ai-music-therapy.git
cd ai-music-therapy
npx http-server
```

Open the address it prints and allow the camera. Opening `index.html` directly does not work, because browsers block model files loaded that way.

## Limits

- An expression is not the same as a feeling, and accuracy has not been measured across different faces or lighting
- It is a demonstration, not a medical or therapy tool
- It reacts to every small change. Averaging over a few seconds would make it calmer
