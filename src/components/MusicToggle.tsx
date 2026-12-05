import { useEffect, useRef, useState } from "react";
import { wedding } from "../config/wedding";
import { asset } from "../lib/site";
import { MusicIcon } from "./icons";

/**
 * Optional background instrumental. Never autoplays: playback only begins
 * after an explicit tap, and the state is announced to assistive technology.
 */
export function MusicToggle() {
  const { music } = wedding.theme;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    if (!music.enabled || !music.src) return;
    const audio = new Audio(asset(music.src));
    audio.loop = true;
    audio.preload = "none";
    audio.volume = Math.min(1, Math.max(0, music.volume));
    audio.addEventListener("error", () => setAvailable(false));
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [music.enabled, music.src, music.volume]);

  if (!music.enabled || !music.src || !available) return null;

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      if (playing) {
        audio.pause();
        setPlaying(false);
      } else {
        await audio.play();
        setPlaying(true);
      }
    } catch {
      setPlaying(false);
    }
  };

  return (
    <div className="fixed bottom-5 left-4 z-40 sm:bottom-7 sm:left-7">
      <button
        type="button"
        onClick={() => void toggle()}
        aria-pressed={playing}
        aria-label={playing ? "Pause background music" : "Play background music"}
        className="group flex items-center gap-3 rounded-full border border-gold/30 bg-cream/80 py-2 pl-2 pr-3 text-ink shadow-[0_12px_36px_-18px_rgba(51,44,38,.55)] backdrop-blur-md transition-all duration-500 hover:border-gold/55 supports-[backdrop-filter]:bg-cream/60"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/30 text-goldink">
          <MusicIcon width={15} height={15} />
        </span>
        <span className="hidden text-[0.54rem] uppercase tracking-[0.2em] sm:block">
          {playing ? "Music on" : "Music off"}
        </span>
        <span className="flex h-4 items-end gap-[2px]" aria-hidden="true">
          {[0, 1, 2].map((bar) => (
            <span
              key={bar}
              className={`w-[2px] bg-gold/70 transition-all duration-500 ${
                playing ? "animate-[equalize_1.1s_ease-in-out_infinite]" : "h-1"
              }`}
              style={playing ? { height: `${5 + bar * 3}px`, animationDelay: `${bar * 0.15}s` } : undefined}
            />
          ))}
        </span>
      </button>
      <style>{`@keyframes equalize { 0%,100% { height: 4px } 50% { height: 14px } }`}</style>
    </div>
  );
}
