"use client";

import { useEffect, useState, useRef } from "react";
import WordCard from "@/components/WordCard";
import wordsData from "@/data/words.json";
import html2canvas from "html2canvas";
// import { Howl } from "howler";

type Word = {
  word: string;
  meaning?: string;
  tts?: string;
};

export default function Page() {
  const [word, setWord] = useState<Word>(wordsData[0]);
  const [animating, setAnimating] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const randomWord = () => {
    setAnimating(true);
    const idx = Math.floor(Math.random() * wordsData.length);
    setTimeout(() => {
      setWord(wordsData[idx]);
      setAnimating(false);
    }, 250); // ให้มีแอนิเมชันสั้น ๆ
  };

  const downloadImage = async () => {
    const el = document.getElementById("capture-card");
    if (!el) return;
    const canvas = await html2canvas(el, { scale: 2 });
    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "lan-word.png";
    a.click();
  };

  const playTTS = () => {
    if (!word.tts) return;
    // const sound = new Howl({ src: [word.tts] });
    // sound.play();
  };

  useEffect(() => {
    // preload audio if any
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6 bg-slate-50">
      <div
        className={`transform transition-all ${
          animating ? "scale-95 opacity-40" : "scale-100 opacity-100"
        }`}
      >
        <div id="capture-card" ref={cardRef}>
          <WordCard item={word} />
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={randomWord}
          className="px-5 py-3 bg-indigo-600 text-white rounded-lg"
        >
          สุ่มคำ
        </button>
        <button
          onClick={playTTS}
          className="px-5 py-3 bg-emerald-500 text-white rounded-lg"
        >
          🔊 เล่นเสียง
        </button>
        <button
          onClick={downloadImage}
          className="px-5 py-3 bg-yellow-500 text-white rounded-lg"
        >
          ⬇️ ดาวน์โหลดรูป (สำหรับ TikTok)
        </button>
      </div>
    </main>
  );
}
