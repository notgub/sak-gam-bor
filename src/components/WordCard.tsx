"use client";

type Word = {
  word: string;
  meaning?: string;
  tts?: string;
};

export default function WordCard({ item }: { item: Word }) {
  return (
    <div
      id="capture-card"
      className="w-[720px] h-[1280px]  from-indigo-50 via-white to-purple-50 rounded-3xl shadow-2xl flex flex-col items-center justify-center p-12 relative overflow-hidden"
    >
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-100 rounded-full blur-3xl opacity-30 -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-100 rounded-full blur-3xl opacity-30 translate-y-1/2 -translate-x-1/2" />

      <div className="text-center z-10">
        <div className="mb-8">
          <span className="text-sm font-medium text-indigo-600 bg-indigo-100 px-4 py-2 rounded-full">
            ภาษาเหนือ
          </span>
        </div>
        <h2 className="text-7xl font-extrabold mb-8 text-gray-900 leading-tight">
          {item.word}
        </h2>
        {item.meaning && (
          <div className="mt-6">
            <p className="text-3xl text-gray-600 font-medium">{item.meaning}</p>
          </div>
        )}
      </div>

      <div className="absolute bottom-12 text-sm text-gray-400 font-medium">
        <span>#ล้านนา #ภาษาเหนือ</span>
      </div>
    </div>
  );
}
