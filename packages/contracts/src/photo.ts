/** No GIF: a phone never makes one, and the image library had a security hole in its GIF reader. */
export const ACCEPTED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const

export const MIN_SHORT_SIDE_PX = 200
export const MAX_LONG_SIDE_PX = 1000
export const MAX_PHOTO_BYTES = 2_097_152
