import creditsJson from "@/data/photo-credits.json";

export interface PhotoCredit { title: string; artist: string; license: string; licenseUrl?: string; source: string }

export const CREDITS = creditsJson as Record<string, PhotoCredit>;

export const photoCredit = (image: string): PhotoCredit | undefined => CREDITS[image.replace(/^\/products\/|\.webp$/g, "")];
