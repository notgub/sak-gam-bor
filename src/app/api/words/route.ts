import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

type Word = {
  word: string;
  meaning?: string;
  tts?: string;
};

// Option 1: Fetch from external API
// Replace this URL with your actual external API endpoint
const EXTERNAL_API_URL = process.env.WORDS_API_URL;

// Option 2: Use Google Sheets API
// You can use Google Sheets as a simple database:
// 1. Create a Google Sheet with columns: word, meaning, tts
// 2. Publish it as CSV or use Google Sheets API
// 3. Fetch from: https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/gviz/tq?tqx=out:csv

// Option 3: Use a headless CMS like Strapi, Contentful, or Sanity
// Option 4: Use a simple JSON file hosted elsewhere (GitHub raw, etc.)

async function fetchFromExternalAPI(): Promise<Word[] | null> {
  if (!EXTERNAL_API_URL) return null;
  
  try {
    const response = await fetch(EXTERNAL_API_URL, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error("Error fetching from external API:", error);
    return null;
  }
}

async function fetchFromGoogleSheets(sheetId: string): Promise<Word[] | null> {
  try {
    // Using CSV export from Google Sheets
    const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv`;
    const response = await fetch(csvUrl, {
      next: { revalidate: 3600 },
    });
    if (!response.ok) return null;
    
    const csv = await response.text();
    const lines = csv.split("\n").filter((line) => line.trim());
    const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));
    
    const words: Word[] = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim().replace(/"/g, ""));
      const word: Word = { word: values[0] || "" };
      if (values[1]) word.meaning = values[1];
      if (values[2]) word.tts = values[2];
      words.push(word);
    }
    return words;
  } catch (error) {
    console.error("Error fetching from Google Sheets:", error);
    return null;
  }
}

// Fallback: Use local JSON file
function getLocalWords(): Word[] {
  try {
    // Read JSON file from file system
    const filePath = join(process.cwd(), "src", "data", "words.json");
    const fileContents = readFileSync(filePath, "utf8");
    return JSON.parse(fileContents);
  } catch (error) {
    console.error("Error loading local words:", error);
    // Ultimate fallback - return some default words
    return [
      { word: "กึ๊ดเติงหา", meaning: "คิดถึง" },
      { word: "ยะหา", meaning: "ทำอะไร" },
      { word: "ฮ่วมกั๋น", meaning: "ด้วยกัน" },
    ];
  }
}

export async function GET() {
  try {
    // Priority 1: Try external API
    if (EXTERNAL_API_URL) {
      const externalWords = await fetchFromExternalAPI();
      if (externalWords && externalWords.length > 0) {
        return NextResponse.json(externalWords);
      }
    }

    // Priority 2: Try Google Sheets (if configured)
    const googleSheetsId = process.env.GOOGLE_SHEETS_ID;
    if (googleSheetsId) {
      const sheetsWords = await fetchFromGoogleSheets(googleSheetsId);
      if (sheetsWords && sheetsWords.length > 0) {
        return NextResponse.json(sheetsWords);
      }
    }

    // Priority 3: Fallback to local JSON
    const localWords = await getLocalWords();
    return NextResponse.json(localWords);
  } catch (error) {
    console.error("Error in words API:", error);
    // Return empty array on error
    return NextResponse.json([], { status: 500 });
  }
}

