export interface CustomerData {
  name: string;
  mobile: string;
  tag: string;
  ghRga: string;
  address: string;
  ownerMobile: string;
}

export const GH_RGA_OPTIONS = ["GH", "RGA", "CLOSE", "NA", "ADD"] as const;
export type GhRgaOption = (typeof GH_RGA_OPTIONS)[number];

export interface AddressPayload {
  address: string;
  tag: string;
  ghRga: string;
}

export function encodeAddress(
  address: string,
  tag: string,
  ghRga: string,
): string {
  const payload: AddressPayload = { address, tag, ghRga };
  return JSON.stringify(payload);
}

export function decodeAddress(encoded: string): AddressPayload {
  try {
    const parsed = JSON.parse(encoded) as AddressPayload;
    if (typeof parsed.address === "string") {
      return parsed;
    }
    // Legacy: plain string
    return { address: encoded, tag: "", ghRga: "" };
  } catch {
    return { address: encoded, tag: "", ghRga: "" };
  }
}
