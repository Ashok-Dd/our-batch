export type Student = {
  id: string;
  name: string;
  rollNumber: string;
  gender: "girl" | "boy";
  image: string;
  /** false while the portrait is only a cartoon stand-in */
  hasPhoto?: boolean;
};
