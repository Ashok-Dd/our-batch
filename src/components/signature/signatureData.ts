import { seededRandom } from "@/lib/utils";

// hand-drawn extras scattered around the names, like doodles on a farewell sheet
export type DoodleKind = "heart" | "star" | "spiral" | "arrow" | "smile" | "bolt" | "text";

const doodleWords = (tag: string) => ["miss u!", tag, "2027", "bye bye!", "friends 4ever", "thank you", "stay in touch", "#bestchapter"];

export const buildDoodles = (tag: string) => {
  const words = doodleWords(tag);
  const random = seededRandom(909);
  const kinds: DoodleKind[] = ["heart", "star", "spiral", "arrow", "smile", "bolt", "text", "heart", "star", "text", "smile", "text"];
  return kinds.map((kind, i) => ({
    kind,
    left: 4 + random() * 88,
    top: 6 + random() * 78,
    rotate: (random() - 0.5) * 50,
    size: 22 + random() * 18,
    color: ["#e83a78", "#3a6ff0", "#13502f", "#c47a00", "#7a3fd0"][i % 5],
    word: words[i % words.length],
  }));
};
