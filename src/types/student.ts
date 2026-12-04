export type Student = {
  id: string;
  name: string;
  rollNumber: string;
  gender: "girl" | "boy";
  image: string;
  thumbnail?: string;
  consentStatus?: "pending" | "approved";
};
