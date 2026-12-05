import { useEffect, useState } from "react";
import { wedding } from "../config/wedding";
import { mapsDirectionsUrl } from "../lib/date";
import {
  canNativeShare,
  copyInvitationLink,
  nativeShare,
  whatsappShareUrl,
} from "../lib/share";
import { asset, coupleNames, getInviteUrl, getInviteUrlDisplay } from "../lib/site";
import { Monogram } from "./Monogram";
import { BotanicalCorner, Flourish } from "./Ornaments";
import { Reveal } from "./Reveal";
import { ArrowUpRight, CheckIcon, CopyIcon, DownloadIcon, MapPin, ShareIcon, WhatsAppIcon } from "./icons";

const QR_COLORS = { dark: "#332c26", light: "#fdfbf6" };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function drawTracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  tracking: number,
) {
  const chars = [...text];
  const widths = chars.map((char) => ctx.measureText(char).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + tracking * (chars.length - 1);
  let x = centerX - total / 2;
  ctx.textAlign = "left";
  chars.forEach((char, index) => {
    ctx.fillText(char, x, y);
    x += widths[index] + tracking;
  });
}

export function Share() {
  const [qr, setQr] = useState<string | null>(null);
  const [qrFailed, setQrFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedLocation, setCopiedLocation] = useState(false);
  const [nativeAvailable, setNativeAvailable] = useState(false);
  const inviteUrl = getInviteUrl();
  const inviteLabel = getInviteUrlDisplay();
  const event = wedding.events[0];
  const locationUrl = event ? mapsDirectionsUrl(event) : inviteUrl;
  const { first, second } = coupleNames();

  useEffect(() => {
    setNativeAvailable(canNativeShare());
    let cancelled = false;
    import("qrcode")
      .then(async (module) => {
        const QRCode = module.default ?? module;
        return QRCode.toDataURL(locationUrl, {
          width: 560,
          margin: 1,
          errorCorrectionLevel: "M",
          color: QR_COLORS,
        });
      })
      .then((dataUrl) => {
        if (!cancelled) setQr(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setQrFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [locationUrl]);

  const copy = async () => {
    const ok = await copyInvitationLink();
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
  };

  const copyLocation = async () => {
    try {
      await navigator.clipboard.writeText(locationUrl);
    } catch {
      const field = document.createElement("textarea");
      field.value = locationUrl;
      field.setAttribute("readonly", "true");
      field.style.position = "absolute";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      document.body.removeChild(field);
    }
    setCopiedLocation(true);
    window.setTimeout(() => setCopiedLocation(false), 2600);
  };

  const downloadQrCard = async () => {
    if (!qr) return;
    try {
      await document.fonts.ready;
      await document.fonts.load('500 150px "Cormorant Garamond"');
      await document.fonts.load('400 34px "Jost"');

      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 1600;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#f8f3ea";
      ctx.fillRect(0, 0, 1200, 1600);

      // inner frames
      ctx.strokeStyle = "rgba(176,139,82,.55)";
      ctx.lineWidth = 2;
      ctx.strokeRect(46, 46, 1108, 1508);
      ctx.strokeStyle = "rgba(176,139,82,.25)";
      ctx.lineWidth = 1;
      ctx.strokeRect(62, 62, 1076, 1476);

      // monogram
      try {
        const monogram = await loadImage(asset("/images/monogram.png"));
        ctx.drawImage(monogram, 520, 120, 160, 160);
      } catch {
        /* the rest of the card is still printable */
      }

      ctx.fillStyle = "#80613a";
      ctx.font = '400 24px "Jost", sans-serif';
      drawTracked(ctx, "THE WEDDING OF", 600, 345, 9);

      const names = `${first} & ${second}`;
      ctx.fillStyle = "#332c26";
      ctx.font = '500 132px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = "center";
      ctx.fillText(names, 600, 490);

      ctx.strokeStyle = "rgba(176,139,82,.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(430, 540);
      ctx.lineTo(770, 540);
      ctx.stroke();

      ctx.fillStyle = "#332c26";
      ctx.font = '300 32px "Jost", sans-serif';
      drawTracked(ctx, wedding.wedding.longDate.toUpperCase(), 600, 602, 6);
      ctx.fillStyle = "#74695e";
      ctx.font = '300 24px "Jost", sans-serif';
      drawTracked(ctx, `${wedding.wedding.city}, ${wedding.wedding.country}`.toUpperCase(), 600, 648, 5);

      const qrImage = await loadImage(qr);
      ctx.fillStyle = QR_COLORS.light;
      ctx.fillRect(330, 740, 540, 540);
      ctx.drawImage(qrImage, 350, 760, 500, 500);
      ctx.strokeStyle = "rgba(176,139,82,.4)";
      ctx.strokeRect(330, 740, 540, 540);

      ctx.fillStyle = "#80613a";
      ctx.font = '400 25px "Jost", sans-serif';
      drawTracked(ctx, "SCAN FOR LOCATION & INVITATION", 600, 1360, 6);

      ctx.fillStyle = "#74695e";
      ctx.font = '300 22px "Jost", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(event ? event.venueName : inviteLabel, 600, 1405);

      ctx.fillStyle = "#332c26";
      ctx.font = 'italic 400 34px "Cormorant Garamond", Georgia, serif';
      ctx.fillText("With love, we invite you to celebrate with us.", 600, 1490);

      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${first.toLowerCase()}-${second.toLowerCase()}-wedding-qr.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      /* If canvas export fails, the QR itself remains available on screen. */
    }
  };

  return (
    <section
      id="share"
      aria-labelledby="share-title"
      className="relative overflow-hidden bg-[linear-gradient(135deg,#edf0e4_0%,#e8ecdf_52%,#f3eee2_100%)] section-pad"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <BotanicalCorner className="absolute -left-10 bottom-0 h-80 w-56 text-sage/25" />
        <BotanicalCorner flip className="absolute -right-8 top-0 h-72 w-52 text-gold/30" />
      </div>

      <div className="container-editorial relative z-10">
        <div className="paper-card mx-auto grid max-w-5xl gap-10 p-6 sm:p-10 md:grid-cols-[1.15fr_0.85fr] md:items-center md:p-14 lg:gap-16">
          <Reveal>
            <p className="eyebrow">Pass it on</p>
            <h2
              id="share-title"
              className="mt-4 font-serif text-[clamp(2.5rem,6vw,3.9rem)] leading-[0.98] tracking-[-0.03em] text-ink"
            >
              Share our joy
            </h2>
            <Flourish className="mt-5 h-7 w-40 text-gold/60" />
            <p className="mt-5 max-w-md text-[0.94rem] leading-[1.85] text-muted">
              Share the invitation, or send the venue location so your loved ones can find their way
              to the celebration easily.
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <a
                href={whatsappShareUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary !bg-[#41594a] !border-[#41594a] hover:!bg-[#34483c] hover:!border-[#34483c]"
              >
                <WhatsAppIcon width={16} height={16} />
                Share on WhatsApp
              </a>
              <button type="button" onClick={copy} className="btn btn-outline">
                {copied ? <CheckIcon width={15} height={15} /> : <CopyIcon width={15} height={15} />}
                {copied ? "Link copied" : "Copy invitation link"}
              </button>
              <a href={locationUrl} target="_blank" rel="noopener noreferrer" className="btn btn-soft">
                <MapPin width={15} height={15} />
                Open location
                <ArrowUpRight width={13} height={13} />
              </a>
              {nativeAvailable && (
                <button type="button" onClick={() => void nativeShare()} className="btn btn-soft">
                  <ShareIcon width={15} height={15} />
                  More options
                </button>
              )}
            </div>

            <div className="mt-5 space-y-2">
              <div className="flex items-center gap-2 border border-gold/20 bg-paper/40 px-3 py-2.5">
                <span className="min-w-0 flex-1 truncate text-[0.7rem] tracking-wide text-muted">
                  {inviteLabel}
                </span>
                <button
                  type="button"
                  onClick={copy}
                  className="shrink-0 text-[0.58rem] uppercase tracking-[0.18em] text-goldink transition-colors hover:text-ink"
                >
                  Copy
                </button>
              </div>
              <div className="flex items-center gap-2 border border-gold/20 bg-paper/40 px-3 py-2.5">
                <span className="min-w-0 flex-1 truncate text-[0.7rem] tracking-wide text-muted">
                  {locationUrl}
                </span>
                <button
                  type="button"
                  onClick={() => void copyLocation()}
                  className="shrink-0 text-[0.58rem] uppercase tracking-[0.18em] text-goldink transition-colors hover:text-ink"
                >
                  {copiedLocation ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
            <p className="sr-only" aria-live="polite">
              {copied ? "Invitation link copied to clipboard." : copiedLocation ? "Location link copied to clipboard." : ""}
            </p>

            <div className="mt-6 flex items-start gap-2.5 text-[0.7rem] leading-relaxed text-muted/80">
              <DownloadIcon className="mt-0.5 h-4 w-4 shrink-0 text-goldink" />
              <p>
                Download a print-ready QR card. The QR opens the venue location for easy directions.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="flex flex-col items-center">
            <div className="w-full max-w-[260px] border border-gold/30 bg-paper p-5 text-center shadow-[0_28px_60px_-38px_rgba(51,44,38,.55)]">
              <div className="flex items-center justify-center gap-2.5">
                <Monogram size="sm" className="!h-8 !w-8 !text-[0.58rem]" />
                <span className="text-[0.48rem] uppercase tracking-[0.22em] text-goldink">
                  Scan for location
                </span>
              </div>
              <div className="mx-auto mt-4 flex aspect-square w-full items-center justify-center border border-gold/15 bg-[#fdfbf6] p-2">
                {qr ? (
                  <img src={qr} alt={`QR code for the reception location of ${first} and ${second}`} width={560} height={560} className="h-full w-full" />
                ) : qrFailed ? (
                  <p className="px-4 text-[0.7rem] leading-relaxed text-muted">
                    QR unavailable. Use the location link below.
                  </p>
                ) : (
                  <span className="h-7 w-7 animate-spin rounded-full border border-gold/30 border-t-gold" aria-label="Generating QR code" />
                )}
              </div>
              <p className="mt-4 font-serif text-[1.28rem] leading-tight text-ink">
                {first} <span className="italic text-gold">&amp;</span> {second}
              </p>
              <p className="mt-1 text-[0.5rem] uppercase tracking-[0.18em] text-muted">
                {wedding.wedding.longDate}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void downloadQrCard()}
              disabled={!qr}
              className="btn btn-outline mt-5 !min-h-[2.5rem] !px-4 !text-[0.58rem]"
            >
              <DownloadIcon width={14} height={14} />
              Download QR card
            </button>
            <p className="mt-3 max-w-[250px] text-center text-[0.6rem] leading-relaxed text-muted/60">
              A4 print-ready PNG · includes our names, date and venue location QR
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
