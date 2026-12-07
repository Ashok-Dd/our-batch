import type { SectionDef } from "@/data/sections/types";
import type { GalleryItem } from "@/data/gallery";

/* ------------------------------------------------------------------ */
/* CSE — B: names in roll-number order, no photos yet.                 */
/* ------------------------------------------------------------------ */
// Roll numbers run 23B91A0574 … 0599, then 05A0 … 05A9, 05B0 … 05B9, 05C0 … 05C9, 05D0 … 05D9, 05E0 … 05E7 (73 numbers: there is no 0595).
const rollNumbersB: string[] = (() => {
  const out: string[] = [];
  for (let n = 74; n <= 99; n++) if (n !== 95) out.push(`23B91A05${n}`);
  for (const letter of "ABCDE") for (let d = 0; d <= 9; d++) { const roll = `23B91A05${letter}${d}`; out.push(roll); if (roll === "23B91A05E7") return out; }
  return out;
})();

/**
 * The classmates from the official list, one line each: `roll` and `name` are the official ones, `signature` is how the
 * name is signed on the wall, `short` is the name on desks and in the name hunt, and `gender` decides the Beauties / Heroes
 * benches (confirmed from the photos where there is one, guessed from the name otherwise — fix any that are wrong).
 * Photos are matched by roll number from public/members-b (see PHOTO_TAILS below).
 */
// Roll numbers that have a photo in public/members-b/<roll number>.webp
const PHOTO_TAILS = new Set("74 75 78 84 85 86 87 88 91 92 93 94 96 97 98 99 A0 A1 A2 A3 A4 A5 A7 A8 A9 B1 B2 B3 B6 B7 B8 B9 C0 C1 C2 C3 C4 C5 C6 C7 C8 C9 D0 D1 D2 D3 D4 D5 D6 D7 D8 D9 E1 E2 E4 E5 E6 E7".split(" "));
const photoFor = (roll: string) => (PHOTO_TAILS.has(roll.slice(-2)) ? `/members-b/${roll}.webp` : undefined);

const people: { roll: string; name: string; signature: string; short: string; gender: "girl" | "boy" }[] = [
  { roll: "23B91A0574", name: "Gadi Madhava Venkata Srikar", signature: "Madhava", short: "Madhava", gender: "boy" },
  { roll: "23B91A0575", name: "Gadiyam Sai Dharani", signature: "Sai Dharani", short: "Dharani", gender: "girl" },
  { roll: "23B91A0576", name: "Gajjarapu Geetha Varshini", signature: "Geetha Varshini", short: "Varshini", gender: "girl" },
  { roll: "23B91A0577", name: "Gajula Mani Subrahmanya Swamy", signature: "Mani Subrahmanya Swamy", short: "Subrahmanya", gender: "boy" },
  { roll: "23B91A0578", name: "Gandham Rama Naga Bhavani Bhaskar", signature: "Gandham Bhaskar", short: "Bhaskar", gender: "boy" },
  { roll: "23B91A0579", name: "Gandham Tanishkar Dattatreya", signature: "Dattatreya", short: "Dattatreya", gender: "boy" },
  { roll: "23B91A0580", name: "Gannamani Mahindra Chowdary", signature: "Mahindra Chowdary", short: "Mahindra", gender: "boy" },
  { roll: "23B91A0581", name: "Ganta Soma Sai Chandrasekhar", signature: "Soma Sai Chandrasekhar", short: "Chandrasekhar", gender: "boy" },
  { roll: "23B91A0582", name: "Gariganti Siva Ram", signature: "Siva Ram", short: "Siva Ram", gender: "boy" },
  { roll: "23B91A0583", name: "Garikaputi Chandramouli", signature: "Chandramouli", short: "Chandramouli", gender: "boy" },
  { roll: "23B91A0584", name: "Gavidi Krishna Chandra", signature: "Krishna Chandra", short: "Krishna", gender: "boy" },
  { roll: "23B91A0585", name: "Geddam Pavan Durga", signature: "Pavan Durga", short: "Durga", gender: "boy" },
  { roll: "23B91A0586", name: "Gedela Prasanna", signature: "Prasanna", short: "Prasanna", gender: "girl" },
  { roll: "23B91A0587", name: "Gella Sravanthi", signature: "Sravanthi", short: "Sravanthi", gender: "girl" },
  { roll: "23B91A0588", name: "Golla Dhanusha", signature: "Dhanusha", short: "Dhanusha", gender: "girl" },
  { roll: "23B91A0589", name: "Golli Pavan Kumar", signature: "Pavan Kumar", short: "Pavan K", gender: "boy" },
  { roll: "23B91A0590", name: "Goluguri Sandeep Reddy", signature: "Sandeep Reddy", short: "Sandeep", gender: "boy" },
  { roll: "23B91A0591", name: "Gondu Ganesh", signature: "Ganesh", short: "Ganesh", gender: "boy" },
  { roll: "23B91A0592", name: "Goteti Kundana Kumari", signature: "Kundana Kumari", short: "Kundana", gender: "girl" },
  { roll: "23B91A0593", name: "Gottumukkala Siddhardha Varma", signature: "Siddhardha Varma", short: "Siddhardha", gender: "boy" },
  { roll: "23B91A0594", name: "Gudidala Manasa", signature: "Manasa", short: "Manasa", gender: "girl" },
  { roll: "23B91A0596", name: "Gurubilli Sai Ganesh", signature: "Sai Ganesh", short: "Sai Ganesh", gender: "boy" },
  { roll: "23B91A0597", name: "Gurugubelli Jahnavi", signature: "Jahnavi", short: "Jahnavi", gender: "girl" },
  { roll: "23B91A0598", name: "Harshith Achanta", signature: "Harshith", short: "Harshith", gender: "boy" },
  { roll: "23B91A0599", name: "Humairaa Muskaan Mohammed", signature: "Humairaa Muskaan", short: "Humairaa", gender: "girl" },
  { roll: "23B91A05A0", name: "Irrinki Yashasri Veeraveni", signature: "Yashasri Veeraveni", short: "Yashasri", gender: "girl" },
  { roll: "23B91A05A1", name: "Jagadeeswar Bhukya", signature: "Jagadeeswar", short: "Jagadeeswar", gender: "boy" },
  { roll: "23B91A05A2", name: "Jami Kameswara Pramodhini", signature: "Pramodhini", short: "Pramodhini", gender: "girl" },
  { roll: "23B91A05A3", name: "Jampana Akshaya", signature: "Akshaya", short: "Akshaya", gender: "girl" },
  { roll: "23B91A05A4", name: "Jana Phaneendra", signature: "Phaneendra", short: "Phaneendra", gender: "boy" },
  { roll: "23B91A05A5", name: "Jetty Lakshmi Sowjanya", signature: "Lakshmi Sowjanya", short: "Sowjanya", gender: "girl" },
  { roll: "23B91A05A6", name: "Juturi Lakshmi Anantha Sankar", signature: "Lakshmi Anantha Sankar", short: "Sankar", gender: "boy" },
  { roll: "23B91A05A7", name: "Kagithapu Sravani", signature: "Sravani", short: "Sravani", gender: "girl" },
  { roll: "23B91A05A8", name: "Kaja Kruthik", signature: "Kruthik", short: "Kruthik", gender: "boy" },
  { roll: "23B91A05A9", name: "Kakara Pallavi Raj", signature: "Pallavi Raj", short: "Pallavi", gender: "girl" },
  { roll: "23B91A05B0", name: "Kalabathula Venkat", signature: "Venkat", short: "Venkat", gender: "boy" },
  { roll: "23B91A05B1", name: "Kalangi Lakshita", signature: "Lakshita", short: "Lakshita", gender: "girl" },
  { roll: "23B91A05B2", name: "Kallakuri Siva Sai Koti Mani Brahma", signature: "Siva Sai Koti", short: "Koti", gender: "boy" },
  { roll: "23B91A05B3", name: "Kalvakolanu S D Venkata Satya Supriya", signature: "Supriya", short: "Supriya", gender: "girl" },
  { roll: "23B91A05B4", name: "Kancharapu Manoj Kumar", signature: "Manoj Kumar", short: "Manoj", gender: "boy" },
  { roll: "23B91A05B5", name: "Kancharlapalli Thirunadh", signature: "Thirunadh", short: "Thirunadh", gender: "boy" },
  { roll: "23B91A05B6", name: "Kanchi Yagna Sri Surya Lakshmi", signature: "Yagna Sri", short: "Yagna", gender: "girl" },
  { roll: "23B91A05B7", name: "Kanchustambham L G N S Satya Sai Manikanta", signature: "Manikanta", short: "Manikanta", gender: "boy" },
  { roll: "23B91A05B8", name: "Kankipati Siva Padam", signature: "Siva", short: "Siva", gender: "boy" },
  { roll: "23B91A05B9", name: "Karampudi Srikanth", signature: "Srikanth", short: "Srikanth", gender: "boy" },
  { roll: "23B91A05C0", name: "Karella Sai Amrutha", signature: "Sai Amrutha", short: "Amrutha", gender: "girl" },
  { roll: "23B91A05C1", name: "Karri Vardhan Sai", signature: "Vardhan Sai", short: "Vardhan", gender: "boy" },
  { roll: "23B91A05C2", name: "Karunagiri Navya Priya Darshini", signature: "Navya Priya Darshini", short: "Navya", gender: "girl" },
  { roll: "23B91A05C3", name: "Kasireddy Hanidhar", signature: "Hanidhar", short: "Hanidhar", gender: "boy" },
  { roll: "23B91A05C4", name: "Katari Sivamani", signature: "Sivamani", short: "Sivamani", gender: "girl" },
  { roll: "23B91A05C5", name: "Kathula D N A A D Eswar", signature: "Eswar", short: "Eswar", gender: "boy" },
  { roll: "23B91A05C6", name: "Katreddi Sitaram", signature: "Sitaram", short: "Sitaram", gender: "boy" },
  { roll: "23B91A05C7", name: "Kavali Pavan Sai", signature: "Pavan Sai", short: "Pavan Sai", gender: "boy" },
  { roll: "23B91A05C8", name: "Kedari Krupa", signature: "Krupa", short: "Krupa", gender: "girl" },
  { roll: "23B91A05C9", name: "Kesireddy Meghana", signature: "Meghana", short: "Meghana", gender: "girl" },
  { roll: "23B91A05D0", name: "Kethini Mohan Sai", signature: "Mohan Sai", short: "Mohan", gender: "boy" },
  { roll: "23B91A05D1", name: "Kobagapu Sai Prasanth", signature: "Sai Prasanth", short: "Prasanth", gender: "boy" },
  { roll: "23B91A05D2", name: "Kodali Sowmya", signature: "Sowmya", short: "Sowmya", gender: "girl" },
  { roll: "23B91A05D3", name: "Kodi Poshik Rushi Keshav", signature: "Poshik", short: "Poshik", gender: "boy" },
  { roll: "23B91A05D4", name: "Kola Lakshmi Venkata Durga Jahnavi", signature: "Jahnavi", short: "Jahnavi", gender: "girl" },
  { roll: "23B91A05D5", name: "Kolla Durga Siva Mukhesh", signature: "Mukhesh", short: "Mukhesh", gender: "boy" },
  { roll: "23B91A05D6", name: "Kolla Manoj Venkata Sai", signature: "Manoj Venkata Sai", short: "Manoj V", gender: "boy" },
  { roll: "23B91A05D7", name: "Kolli Dhanushma", signature: "Dhanushma", short: "Dhanushma", gender: "girl" },
  { roll: "23B91A05D8", name: "Konakalla Hasini", signature: "Hasini", short: "Hasini", gender: "girl" },
  { roll: "23B91A05D9", name: "Koppella Praneetha", signature: "Praneetha", short: "Praneetha", gender: "girl" },
  { roll: "23B91A05E0", name: "Koppolu Harshavardhan", signature: "Harshavardhan", short: "Harshavardhan", gender: "boy" },
  { roll: "23B91A05E1", name: "Korakuti Uma Venkata Sai Vinay", signature: "Uma Venkata Sai Vinay", short: "Vinay", gender: "boy" },
  { roll: "23B91A05E2", name: "Kotapati Renuka Chowdary", signature: "Renuka Chowdary", short: "Renuka", gender: "girl" },
  { roll: "23B91A05E3", name: "Kotaru Pramod Kumar", signature: "Pramod Kumar", short: "Pramod", gender: "boy" },
  { roll: "23B91A05E4", name: "Kothapalli Chandini", signature: "Chandini", short: "Chandini", gender: "girl" },
  { roll: "23B91A05E5", name: "Kotni Pavan", signature: "Pavan", short: "Pavan", gender: "boy" },
  { roll: "23B91A05E6", name: "Kotti Chaitanya Venkata Sai", signature: "Chaitanya Venkata Sai", short: "Chaitanya", gender: "boy" },
  { roll: "23B91A05E7", name: "Kukkala Ajay Kumar", signature: "Ajay Kumar", short: "Ajay", gender: "boy" },
];


/**
 * Section B's memories (files in public/gallery/b). To add more, put the file there and add a line here
 * (photos as .webp/.jpg, videos as H.264 .mp4 with a `-poster.webp` still; set `size: [width, height]` of the file).
 */
const gallery: GalleryItem[] = [
  { id: "b-v1", kind: "video", ratio: "wide", title: "Video 1", src: "/gallery/b/v1.mp4", poster: "/gallery/b/v1-poster.webp", duration: "0:11", size: [800, 450] },
  { id: "b-v2", kind: "video", ratio: "wide", title: "Video 2", src: "/gallery/b/v2.mp4", poster: "/gallery/b/v2-poster.webp", duration: "0:06", size: [800, 450] },
  { id: "b-v3", kind: "video", ratio: "wide", title: "Video 3", src: "/gallery/b/v3.mp4", poster: "/gallery/b/v3-poster.webp", duration: "0:12", size: [800, 450] },
  { id: "b-v4", kind: "video", ratio: "wide", title: "Video 4", src: "/gallery/b/v4.mp4", poster: "/gallery/b/v4-poster.webp", duration: "0:13", size: [800, 450] },
  { id: "b-p1", kind: "photo", ratio: "square", title: "Photo 1", src: "/gallery/b/p1.webp", size: [1207, 1279] },
];

export const sectionB: SectionDef = {
  id: "b",
  letter: "B",
  rollNumbers: rollNumbersB,
  students: people.map((person) => ({ id: `b-${person.roll.slice(-4)}`, name: person.name, rollNumber: person.roll, gender: person.gender, image: photoFor(person.roll) })),
  roster: people.map((person) => ({ rollNumber: person.roll, signature: person.signature, desk: person.short })),
  gallery,
};
