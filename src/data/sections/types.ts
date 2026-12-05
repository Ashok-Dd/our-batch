import type { Student } from "@/types/student";
import type { GalleryItem } from "@/data/gallery";

export type SectionId = "a" | "b";

/** A student as written in a data file: the photo is optional (a cartoon avatar is drawn until one is added). */
export type StudentInput = Omit<Student, "image"> & { image?: string };

/** One line of the signature wall / name hunt / desk tags. */
export interface RosterEntry {
  rollNumber: string;
  /** the name as it is signed */
  signature: string;
  /** the short name on desks and in the name hunt */
  desk: string;
}

/** Everything that differs between the sections — a section's whole website is built from this. */
export interface SectionDef {
  id: SectionId;
  letter: string;
  /** every roll number Sir calls, in order (a number with no student is "absent") */
  rollNumbers: string[];
  students: StudentInput[];
  roster: RosterEntry[];
  gallery: GalleryItem[];
}
