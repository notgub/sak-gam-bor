"use client";
import React from "react";

type Word = {
  word: string;
  meaning?: string;
  tts?: string;
};

export default function WordCard({ item }: { item: Word }) {
  return (
    <div
      id="capture-card"
      className="w-[720px] h-[1280px] bg-gradient-to-b from-white to-slate-100 rounded-3xl shadow-2xl flex flex-col items-center justify-center p-8"
    >
      <div className="text-center">
        <h2 className="text-6xl font-extrabold mb-6">{item.word}</h2>
        <p className="text-2xl opacity-80">{item.meaning}</p>
      </div>

      <div className="absolute bottom-16 text-sm opacity-60">
        <span>สุ่มคำภาษาเหนือ • #ล้านนา</span>
      </div>
    </div>
  );
}
