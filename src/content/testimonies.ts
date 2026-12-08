import type { Testimony } from "./types";

const common = {
  transcript: "[TRANSCRIPT TO COME: recorded with the speaker's consent]",
  audio: "",
  consent: false,
  published: true,
};

/** Audio is not recorded yet. Portraits stay unidentifiable until real speakers give consent. */
export const testimonies: Testimony[] = [
  {
    ...common,
    id: "new-way",
    speaker: "Anonymous",
    topic: "Recovery",
    title: "Finding a new way",
    seconds: 48,
    photo: "man-praying-profile",
  },
  {
    ...common,
    id: "back-to-class",
    speaker: "[NAME]",
    topic: "Education",
    title: "The day I went back to class",
    seconds: 72,
    photo: "silhouette-prayer",
  },
  {
    ...common,
    id: "far-from-home",
    speaker: "[NAME]",
    topic: "Family",
    title: "A family, far from home",
    seconds: 55,
    photo: "man-praying-dark",
  },
];
