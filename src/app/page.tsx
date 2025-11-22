"use client";

import { useEffect, useState, useRef } from "react";
import WordCard from "@/components/WordCard";
import { Howl } from "howler";
import { toPng } from "html-to-image";

type Word = {
  word: string;
  meaning?: string;
  tts?: string;
};

export default function Page() {
  const [word, setWord] = useState<Word | null>(null);
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [animating, setAnimating] = useState(false);
  const [sharing, setSharing] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  // Fetch words from API
  useEffect(() => {
    const fetchWords = async () => {
      try {
        const response = await fetch("/api/words");
        if (!response.ok) throw new Error("Failed to fetch words");
        const data = await response.json();
        setWords(data);
        if (data.length > 0) {
          setWord(data[0]);
        }
      } catch (error) {
        console.error("Error fetching words:", error);
        // Fallback to empty array
        setWords([]);
      } finally {
        setLoading(false);
      }
    };
    fetchWords();
  }, []);

  const randomWord = () => {
    if (words.length === 0) return;
    setAnimating(true);
    const idx = Math.floor(Math.random() * words.length);
    setTimeout(() => {
      setWord(words[idx]);
      setAnimating(false);
    }, 300);
  };

  const shareToTikTok = async () => {
    const el = document.getElementById("capture-card");
    if (!el) return;

    setSharing(true);
    try {
      // Create a temporary simplified version with inline styles to avoid lab() color parsing issues
      const tempContainer = document.createElement("div");
      tempContainer.style.position = "absolute";
      tempContainer.style.left = "-9999px";
      tempContainer.style.top = "0";
      document.body.appendChild(tempContainer);

      // Clone the card and apply inline styles
      const clonedCard = el.cloneNode(true) as HTMLElement;
      tempContainer.appendChild(clonedCard);

      // Apply inline styles to avoid lab() color issues
      // Main card container
      const mainCard =
        (clonedCard.querySelector('[id="capture-card"]') as HTMLElement) ||
        clonedCard;
      if (mainCard) {
        mainCard.style.background =
          "linear-gradient(to bottom right, rgb(238, 242, 255), rgb(255, 255, 255), rgb(250, 245, 255))";
        mainCard.style.width = "720px";
        mainCard.style.height = "1280px";
        mainCard.style.borderRadius = "24px";
        mainCard.style.boxShadow = "0 25px 50px -12px rgba(0, 0, 0, 0.25)";
        mainCard.style.display = "flex";
        mainCard.style.flexDirection = "column";
        mainCard.style.alignItems = "center";
        mainCard.style.justifyContent = "center";
        mainCard.style.padding = "48px";
        mainCard.style.position = "relative";
        mainCard.style.overflow = "hidden";
      }

      // Decorative background circles
      const decorativeCircles = clonedCard.querySelectorAll(
        "div[class*='bg-indigo-100'], div[class*='bg-purple-100']"
      );
      decorativeCircles.forEach((circle) => {
        const circleEl = circle as HTMLElement;
        if (circleEl.classList.toString().includes("bg-indigo-100")) {
          circleEl.style.background = "rgb(224, 231, 255)";
          circleEl.style.opacity = "0.3";
        } else if (circleEl.classList.toString().includes("bg-purple-100")) {
          circleEl.style.background = "rgb(243, 232, 255)";
          circleEl.style.opacity = "0.3";
        }
      });

      // Badge (ภาษาเหนือ)
      const badges = clonedCard.querySelectorAll(
        "span[class*='bg-indigo-100']"
      );
      badges.forEach((badge) => {
        const badgeEl = badge as HTMLElement;
        badgeEl.style.background = "rgb(224, 231, 255)";
        badgeEl.style.color = "rgb(79, 70, 229)";
      });

      // Text elements
      const h2Elements = clonedCard.querySelectorAll("h2");
      h2Elements.forEach((h2) => {
        (h2 as HTMLElement).style.color = "rgb(17, 24, 39)";
      });

      const pElements = clonedCard.querySelectorAll("p");
      pElements.forEach((p) => {
        const pEl = p as HTMLElement;
        if (pEl.classList.toString().includes("text-gray-600")) {
          pEl.style.color = "rgb(75, 85, 99)";
        } else if (pEl.classList.toString().includes("text-gray-400")) {
          pEl.style.color = "rgb(156, 163, 175)";
        }
      });

      const spanElements = clonedCard.querySelectorAll("span");
      spanElements.forEach((span) => {
        const spanEl = span as HTMLElement;
        if (spanEl.classList.toString().includes("text-indigo-600")) {
          spanEl.style.color = "rgb(79, 70, 229)";
        } else if (spanEl.classList.toString().includes("text-gray-400")) {
          spanEl.style.color = "rgb(156, 163, 175)";
        }
      });

      const dataUrl = await toPng(clonedCard, { cacheBust: true });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `lan-word-${word?.word || "random"}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error sharing:", error);
      alert("เกิดข้อผิดพลาดในการแชร์ กรุณาลองอีกครั้ง");
    } finally {
      setSharing(false);
    }
  };

  const playTTS = () => {
    if (!word?.tts) return;
    const sound = new Howl({ src: [word.tts] });
    sound.play();
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center  from-indigo-50 via-white to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">กำลังโหลด...</p>
        </div>
      </main>
    );
  }

  if (!word) {
    return (
      <main className="min-h-screen flex items-center justify-center  from-indigo-50 via-white to-purple-50">
        <div className="text-center">
          <p className="text-gray-600">ไม่พบข้อมูลคำศัพท์</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 p-6  from-indigo-50 via-white to-purple-50">
      <div className="text-center mb-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          สุ่มคำภาษาเหนือ
        </h1>
        <p className="text-gray-600">เรียนรู้คำศัพท์ล้านนา</p>
      </div>

      <div
        className={`transform transition-all duration-300 ${
          animating ? "scale-95 opacity-40" : "scale-100 opacity-100"
        }`}
      >
        <div id="capture-card" ref={cardRef}>
          <WordCard item={word} />
        </div>
      </div>

      <div className="flex flex-wrap gap-3 justify-center max-w-2xl">
        <button
          onClick={randomWord}
          disabled={animating || words.length === 0}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <span>🎲</span>
          <span>สุ่มคำ</span>
        </button>
        {word.tts && (
          <button
            onClick={playTTS}
            className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
          >
            <span>🔊</span>
            <span>เล่นเสียง</span>
          </button>
        )}
        <button
          onClick={shareToTikTok}
          disabled={sharing}
          className="px-6 py-3 from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {sharing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>กำลังสร้าง...</span>
            </>
          ) : (
            <>
              <span>📱</span>
              <span>แชร์ไป TikTok</span>
            </>
          )}
        </button>
      </div>
    </main>
  );
}
