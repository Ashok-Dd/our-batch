import type { Student } from "@/types/student";

/**
 * The lines on the Love Notes screen.
 *  - `personalNotes` are the closest friends' own, more loving notes (by roll number); they win over everything else.
 *  - everyone else gets one of the kind "best for the future" lines in `loveLines`, where `{name}` becomes their short name.
 * There are more lines than people, and neighbours always get different ones.
 */
export const loveLines: string[] = [
  "{name}, wishing you a bright and successful future. All the best!",
  "May every goal you set find its way to you, {name}.",
  "Go chase your dreams, {name}. You have everything it takes.",
  "Here is to a great career and an even greater life, {name}.",
  "Wishing you good health, good friends and good luck wherever you go.",
  "Your best days are still ahead. Make them count, {name}.",
  "All the best for the next chapter, {name}. Make it your best one.",
  "May success follow you everywhere, and may you never lose your smile.",
  "Work hard, stay humble, and enjoy every step, {name}.",
  "Wishing you a future full of opportunities and happy surprises.",
  "{name}, may your hard work turn into everything you hope for.",
  "Stay curious and keep learning, {name}. The world has a lot to offer you.",
  "May every new place you go feel like home, {name}.",
  "Congratulations on completing this journey, {name}. On to the next one!",
  "Wishing you peace, joy and a great job offer very soon, {name}.",
  "Whatever path you choose, {name}, we know you will do well.",
  "May luck always be on your side, {name}.",
  "Dream big, {name}. Then go and make it happen.",
  "Wishing you a future as bright as your smile.",
  "{name}, may you always find reasons to smile and people who care.",
  "Take care of yourself, and take every opportunity that comes.",
  "May life be kind to you, {name}, in every way.",
  "Best wishes for everything you do next, {name}.",
  "{name}, you have a lot to be proud of. Keep going.",
  "May your career be full of growth and your days full of happiness.",
  "Wishing you all the success in the world, {name}.",
  "Keep your head high and your heart kind, {name}.",
  "The future looks good on you, {name}. Go and enjoy it.",
  "May you reach every height you aim for, {name}.",
  "Good luck for your future plans, {name}. Believe in yourself.",
  "Stay happy, stay healthy and stay in touch, {name}.",
  "Wishing you new friends, new adventures and new wins.",
  "{name}, may every day ahead bring you something to celebrate.",
  "All the best for the interviews, the offers and everything in between.",
  "May you grow into everything you want to be, {name}.",
  "A big thank you for being a good classmate, {name}. Wishing you the best.",
  "Wishing you happiness at every turn, {name}.",
  "May your efforts be rewarded and your dreams come true, {name}.",
  "Have a wonderful life ahead, {name}. You deserve it.",
  "Good luck, {name}. Go and show the world what you can do.",
  "May your future be full of good people and good news.",
  "Whatever you do, {name}, do it with a smile. All the best!",
  "Wishing you a smooth journey into the next phase of life, {name}.",
  "Stay positive, stay focused and stay yourself, {name}.",
  "May the years ahead be kinder and brighter than the ones behind.",
  "Best wishes, {name}. Keep shining wherever you are.",
  "Wishing you strength for every challenge and joy for every win.",
  "{name}, we are sure you will do great things. All the best!",
  "May you find work you love and people you love, {name}.",
  "Take the leap, {name}. The future is waiting for you.",
  "Wishing you a life full of good moments, {name}.",
  "Good luck, good health and good times to you, {name}.",
  "Keep growing, keep trying, and never stop believing in yourself.",
  "All the very best for whatever comes next, {name}.",
  "{name}, may every effort you make bring you closer to your dreams.",
  "Wishing you a future full of smiles and success.",
  "Be proud of how far you have come, {name}, and excited about how far you will go.",
  "May your life be as colourful as your college days, {name}.",
  "{name}, here is to new beginnings and big achievements.",
  "Stay in touch and let us know how it all goes, {name}. Best wishes!",
  "May your dreams be big and your worries small, {name}.",
  "Wishing you the best of everything, always.",
  "{name}, you are going to do wonderful things. Keep going.",
  "May the road ahead be smooth, and the destination even better.",
  "Wishing you success in everything you try, {name}.",
  "A happy and successful life to you, {name}. All the best!",
  "May every sunrise bring you a new opportunity, {name}.",
  "Keep working towards your goals, {name}. They will come true.",
  "{name}, may your future be everything you have hoped for.",
  "Wishing you courage, confidence and a lot of luck.",
  "May every tomorrow be a little better than today, {name}.",
  "{name}, enjoy the journey ahead. You have earned it.",
  "Be happy, be healthy, be successful, {name}.",
  "May you always be surrounded by good people, {name}.",
  "Good luck with everything, {name}. We are rooting for you.",
  "Wishing you a bright tomorrow and a beautiful life.",
  "{name}, may your path be filled with chances and your heart with peace.",
  "Congratulations, {name}, and best wishes for what lies ahead.",
  "Keep learning, keep smiling and keep moving forward, {name}.",
  "Success is waiting for you, {name}. Go get it.",
  "{name}, wishing you big dreams and bigger achievements.",
  "May your hard work always be noticed and your kindness always remembered.",
  "Here is to a future full of promise, {name}.",
  "All the best for life after college, {name}. Make it amazing.",
];

/**
 * More loving notes from the closest friends, by roll number, with the nickname they are called by.
 * To change one, edit the text; to add one, add a roll number. These replace the shared lines above.
 */
export const personalNotes: Record<string, string> = {
  "23B91A0508": "Kushi, the bench will never sound the same without you. Promise you will call, even if it is only to complain about us.",
  "23B91A0511": "Satthiii!! Missing you already. Promise we will meet every year, and the first treat is on you.",
  "23B91A0518": "Pottiiii, who will I tease every day now? Class will be so boring without you, my drama queen. Miss you like crazy. Promise you will never leave the group!",
  "23B91A0522": "Our CR, forever. Who will shout \"sir is coming\" now? Miss you, CR, and thank you for everything.",
  "23B91A0542": "Nitheshwar, thank you for being the friend who never let us down. Miss you, and do not forget to invite me for your pelli!",
  "23B91A0544": "Kurroda, you are the reason our last bench stayed noisy. Promise you will never leave the group.",
  "23B91A0545": "Praneeth, you leave a gap in our group that nobody else can fill. Miss you. Promise to call, okay?",
  "23B91A0548": "Sarma, from the first day to the last you were one of us. Miss you, and call us first when life gets big.",
  "23B91A0549": "Mahiii, my heart goes quiet without your laugh. Miss you so much. Promise we will meet every festival, and do not forget to invite me for your pelli!",
  "23B91A0553": "Satya, steady and kind till the end. Missing you already. Promise us a reunion, and a big treat.",
  "23B91A0554": "Srikar, my loveliest teacher ever. Your patience taught me more than any class did, and I fell in love with our friendship. I will miss you so much. Promise we will never lose it.",
  "23B91A0569": "Mani, the bench will miss you the most. Promise we will meet again, with more stories and more laughter.",
  "23B91A0570": "Jyothsna, you are one of the sweetest parts of these four years. I will miss your smile every day. Promise we will stay close, and do not forget to invite me for your pelli!",
  "23B91A0572": "Keerthana, you were the heart of so many of our days. Miss you. Promise to message every week, and do not forget to invite me for your pelli!",
};

/** The pet name a close friend is called by (shown under the name on their note). */
export const nicknames: Record<string, string> = {
  "23B91A0508": "Kushi",
  "23B91A0511": "Satthiii",
  "23B91A0518": "Pottiiii",
  "23B91A0522": "CR",
  "23B91A0544": "Kurroda",
  "23B91A0549": "Mahiii",
  "23B91A0569": "Mani",
};

export const nicknameFor = (student: Student) => nicknames[student.rollNumber];

/** The line shown beside a person's photo. `position` is their place in roll order; `offset` keeps the sections' lines different. */
export function loveNoteFor(student: Student, position: number, shortName: string, offset: number) {
  const own = personalNotes[student.rollNumber];
  if (own) return own;
  const line = loveLines[(position * 5 + offset) % loveLines.length];
  return line.replace("{name}", shortName);
}
