import type { GalleryItem } from "@/data/gallery";
import { mainName, signatureNames } from "@/data/names";
import type { SectionDef, StudentInput } from "@/data/sections/types";
import { students as profiles } from "@/data/students";

/* CSE — A: roll numbers 23B91A0501 … 0573 (73 numbers), names from the signature list. */
const rollNumbers = Array.from({ length: 73 }, (_, i) => `23B91A05${String(i + 1).padStart(2, "0")}`);
const nameOf = (rollNumber: string) => signatureNames[Number(rollNumber.slice(-2)) - 1];

/**
 * Classmates who have no profile photo yet: they are in Our People (with a cartoon portrait) and absent in class.
 * To add a photo, move the person into src/data/students.ts with an `image`.
 */
const withoutPhoto: Record<string, "girl" | "boy"> = {
  "23B91A0525": "girl", // Bala Tripura sundari
  "23B91A0532": "boy", //  Bhanu (guessed — fix if wrong)
  "23B91A0540": "boy", //  Mohan
  "23B91A0555": "boy", //  Akhilesh
  "23B91A0560": "girl", // Amrutha
  "23B91A0567": "boy", //  Abhinav
  "23B91A0568": "girl", // Ramya sri
  "23B91A0571": "boy", //  Sudheer
};

const students: StudentInput[] = [
  // profiles still called "Student 05xx" get their real name from the signature list
  ...profiles.map((student) => (/^Student \d+$/.test(student.name) ? { ...student, name: nameOf(student.rollNumber) } : student)),
  ...Object.entries(withoutPhoto).map(([rollNumber, gender]) => ({ id: `student-${rollNumber.slice(-4)}`, name: nameOf(rollNumber), rollNumber, gender })),
].sort((a, b) => (a.rollNumber < b.rollNumber ? -1 : 1));

/**
 * Section A's memories (files in public/gallery/a). To add more, put the file there and add a line here:
 * photos as .webp/.jpg, videos as H.264 .mp4 (iPhone .MOV files must be converted first) with a `-poster.webp` still.
 * Set `size: [width, height]` of the file so its frame is portrait or landscape exactly like the picture (without it, `ratio` is used).
 */
const gallery: GalleryItem[] = [
  { id: "a-p1", kind: "photo", ratio: "wide", title: "Photo 1", src: "/gallery/a/p1.webp", size: [1600, 900] },
  { id: "a-v1", kind: "video", ratio: "tall", title: "Video 1", src: "/gallery/a/v1.mp4", poster: "/gallery/a/v1-poster.webp", duration: "0:13", size: [540, 960] },
  { id: "a-v2", kind: "video", ratio: "tall", title: "Video 2", src: "/gallery/a/v2.mp4", poster: "/gallery/a/v2-poster.webp", duration: "0:12", size: [540, 960] },
  { id: "a-p2", kind: "photo", ratio: "wide", title: "Photo 2", src: "/gallery/a/p2.webp", size: [1600, 900] },
  { id: "a-v3", kind: "video", ratio: "tall", title: "Video 3", src: "/gallery/a/v3.mp4", poster: "/gallery/a/v3-poster.webp", duration: "0:11", size: [540, 960] },
  { id: "a-v4", kind: "video", ratio: "wide", title: "Video 4", src: "/gallery/a/v4.mp4", poster: "/gallery/a/v4-poster.webp", duration: "0:10", size: [800, 450] },
  { id: "a-p3", kind: "photo", ratio: "wide", title: "Photo 3", src: "/gallery/a/p3.webp", size: [1600, 900] },
  { id: "a-v5", kind: "video", ratio: "wide", title: "Video 5", src: "/gallery/a/v5.mp4", poster: "/gallery/a/v5-poster.webp", duration: "0:02", size: [800, 450] },
  { id: "a-v6", kind: "video", ratio: "wide", title: "Video 6", src: "/gallery/a/v6.mp4", poster: "/gallery/a/v6-poster.webp", duration: "0:01", size: [800, 450] },
  { id: "a-p4", kind: "photo", ratio: "wide", title: "Photo 4", src: "/gallery/a/p4.webp", size: [1600, 900] },
  { id: "a-v7", kind: "video", ratio: "wide", title: "Video 7", src: "/gallery/a/v7.mp4", poster: "/gallery/a/v7-poster.webp", duration: "0:11", size: [800, 450] },
  { id: "a-v8", kind: "video", ratio: "wide", title: "Video 8", src: "/gallery/a/v8.mp4", poster: "/gallery/a/v8-poster.webp", duration: "0:09", size: [800, 450] },
  { id: "a-p5", kind: "photo", ratio: "wide", title: "Photo 5", src: "/gallery/a/p5.webp", size: [1600, 900] },
  { id: "a-v9", kind: "video", ratio: "wide", title: "Video 9", src: "/gallery/a/v9.mp4", poster: "/gallery/a/v9-poster.webp", duration: "0:04", size: [800, 450] },
  { id: "a-v10", kind: "video", ratio: "wide", title: "Video 10", src: "/gallery/a/v10.mp4", poster: "/gallery/a/v10-poster.webp", duration: "0:07", size: [800, 450] },
  { id: "a-p6", kind: "photo", ratio: "wide", title: "Photo 6", src: "/gallery/a/p6.webp", size: [1600, 900] },
  { id: "a-v11", kind: "video", ratio: "wide", title: "Video 11", src: "/gallery/a/v11.mp4", poster: "/gallery/a/v11-poster.webp", duration: "0:09", size: [800, 450] },
  { id: "a-v12", kind: "video", ratio: "wide", title: "Video 12", src: "/gallery/a/v12.mp4", poster: "/gallery/a/v12-poster.webp", duration: "0:11", size: [800, 450] },
  { id: "a-p7", kind: "photo", ratio: "wide", title: "Photo 7", src: "/gallery/a/p7.webp", size: [1600, 900] },
  { id: "a-v13", kind: "video", ratio: "wide", title: "Video 13", src: "/gallery/a/v13.mp4", poster: "/gallery/a/v13-poster.webp", duration: "0:10", size: [800, 450] },
  { id: "a-p8", kind: "photo", ratio: "wide", title: "Photo 8", src: "/gallery/a/p8.webp", size: [1600, 900] },
  { id: "a-p9", kind: "photo", ratio: "wide", title: "Photo 9", src: "/gallery/a/p9.webp", size: [1600, 900] },
  { id: "a-p10", kind: "photo", ratio: "wide", title: "Photo 10", src: "/gallery/a/p10.webp", size: [1600, 900] },
  { id: "a-p11", kind: "photo", ratio: "wide", title: "Photo 11", src: "/gallery/a/p11.webp", size: [1600, 900] },
  { id: "a-p12", kind: "photo", ratio: "wide", title: "Photo 12", src: "/gallery/a/p12.webp", size: [1600, 900] },
  { id: "a-p13", kind: "photo", ratio: "landscape", title: "Photo 13", src: "/gallery/a/p13.webp", size: [1280, 960] },
  { id: "a-p14", kind: "photo", ratio: "landscape", title: "Photo 14", src: "/gallery/a/p14.webp", size: [1600, 1200] },
  { id: "a-p15", kind: "photo", ratio: "landscape", title: "Photo 15", src: "/gallery/a/p15.webp", size: [1600, 1200] },
  { id: "a-p16", kind: "photo", ratio: "landscape", title: "Photo 16", src: "/gallery/a/p16.webp", size: [1600, 1200] },
  { id: "a-p17", kind: "photo", ratio: "landscape", title: "Photo 17", src: "/gallery/a/p17.webp", size: [1600, 1200] },
  { id: "a-p18", kind: "photo", ratio: "landscape", title: "Photo 18", src: "/gallery/a/p18.webp", size: [1600, 1200] },
  { id: "a-p19", kind: "photo", ratio: "landscape", title: "Photo 19", src: "/gallery/a/p19.webp", size: [1600, 1200] },
  { id: "a-p20", kind: "photo", ratio: "landscape", title: "Photo 20", src: "/gallery/a/p20.webp", size: [1600, 1200] },
  { id: "a-p21", kind: "photo", ratio: "landscape", title: "Photo 21", src: "/gallery/a/p21.webp", size: [1600, 1200] },
  { id: "a-p22", kind: "photo", ratio: "landscape", title: "Photo 22", src: "/gallery/a/p22.webp", size: [1600, 1200] },
  { id: "a-p23", kind: "photo", ratio: "portrait", title: "Photo 23", src: "/gallery/a/p23.webp", size: [1200, 1600] },
  { id: "a-v14", kind: "video", ratio: "wide", title: "Video 14", src: "/gallery/a/v14.mp4", poster: "/gallery/a/v14-poster.webp", duration: "0:28", size: [800, 450] },
  { id: "a-v15", kind: "video", ratio: "tall", title: "Video 15", src: "/gallery/a/v15.mp4", poster: "/gallery/a/v15-poster.webp", duration: "0:35", size: [538, 960] },
];

export const sectionA: SectionDef = {
  id: "a",
  letter: "A",
  rollNumbers,
  students,
  roster: signatureNames.map((signature, i) => ({ rollNumber: rollNumbers[i], signature, desk: mainName(signature) })),
  gallery,
};
