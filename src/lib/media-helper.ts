import verifiedMediaJson from "@/data/verified-media.json";
import type { VerifiedPhoto } from "@/schemas/atlas";

const MEDIA_MAP = verifiedMediaJson as Record<string, VerifiedPhoto>;

export function getVerifiedPhoto(
  mediaKey: string,
  overrideCaption?: string
): VerifiedPhoto {
  const entry = MEDIA_MAP[mediaKey];
  if (!entry) {
    throw new Error(`Missing verified media entry for key "${mediaKey}"`);
  }
  return overrideCaption ? { ...entry, caption: overrideCaption } : entry;
}
