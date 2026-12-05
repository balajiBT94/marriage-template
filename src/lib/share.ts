import { wedding } from "../config/wedding";
import { getInviteUrl } from "./site";

export function invitationMessage(url = getInviteUrl()): string {
  return wedding.share.message.replaceAll("{url}", url);
}

export function whatsappShareUrl(url = getInviteUrl()): string {
  return `https://wa.me/?text=${encodeURIComponent(invitationMessage(url))}`;
}

export function whatsappDirectUrl(phone: string, url = getInviteUrl()): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(invitationMessage(url))}`;
}

export function canNativeShare(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function"
  );
}

export async function nativeShare(): Promise<"shared" | "cancelled" | "unsupported"> {
  const url = getInviteUrl();
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return "unsupported";
  }
  try {
    await navigator.share({
      title: wedding.seo.title,
      text: wedding.share.message.replace(" {url}", "").replace("{url}", ""),
      url,
    });
    return "shared";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    return "unsupported";
  }
}

/** Share the invitation with the native share sheet, falling back to WhatsApp. */
export async function shareInvitation(): Promise<void> {
  const result = await nativeShare();
  if (result === "unsupported") {
    window.open(whatsappShareUrl(), "_blank", "noopener,noreferrer");
  }
}

export async function copyInvitationLink(): Promise<boolean> {
  const url = getInviteUrl();
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = url;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
