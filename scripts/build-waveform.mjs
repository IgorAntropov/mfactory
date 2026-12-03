import { spawn } from "node:child_process";
import { once } from "node:events";
import { writeFile } from "node:fs/promises";

const [input, output] = process.argv.slice(2);
if (!input || !output) throw new Error("Usage: node scripts/build-waveform.mjs input.mp3 output.peaks.json");

const decoder = spawn("ffmpeg", [
  "-v", "error", "-nostdin", "-i", input, "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "pipe:1",
], { stdio: ["ignore", "pipe", "inherit"] });
const completion = once(decoder, "close");
const chunks = [];
for await (const chunk of decoder.stdout) chunks.push(chunk);
const [exitCode] = await completion;
if (exitCode !== 0) throw new Error("Could not decode audio");

const pcm = Buffer.concat(chunks);
const samples = Math.floor(pcm.length / 2);
if (!samples) throw new Error("Audio contains no samples");

const columns = Math.min(128, samples);
const amplitudes = Array.from({ length: columns }, (_, column) => {
  const start = Math.floor(column * samples / columns);
  const end = Math.floor((column + 1) * samples / columns);
  let squares = 0;
  for (let i = start; i < end; i++) squares += (pcm.readInt16LE(i * 2) / 32768) ** 2;
  return Math.sqrt(squares / (end - start));
});
const max = Math.max(0.001, ...amplitudes);
await writeFile(output, JSON.stringify(amplitudes.map((value) => Number((value / max).toFixed(3)))) + "\n");
