export const VALID_IMAGE_FORMATS = [
  "png",
  "jpg",
  "jpeg",
  "jfif",
  "webp",
] as const;

export type ImageFormat = "png" | "jpg" | "jpeg" | "webp";
