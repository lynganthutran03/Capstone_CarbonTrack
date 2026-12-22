const PAGE_W_MM = 210;
const PAGE_H_MM = 297;
const MARGIN_MM = 10;
const MAX_CANVAS_PX = 30000;

export function reportFileName(monthKey: string, userName: string) {
  const [mm, yyyy] = monthKey.split("/");
  const safeName = userName.replace(/[\\/:*?"<>|]+/g, " ").trim();
  return [`CarbonTrack`, `${mm}-${yyyy}`, safeName].filter(Boolean).join(" - ") + ".pdf";
}

async function waitForAssets(el: HTMLElement) {
  const images = Array.from(el.querySelectorAll("img"));
  await Promise.all(images.map((img) => img.decode().catch(() => undefined)));
  await document.fonts?.ready;
}

function safeBreaks(el: HTMLElement) {
  const top = el.getBoundingClientRect().top;
  return Array.from(el.querySelectorAll<HTMLElement>("[data-pdf-block]"))
    .map((n) => n.getBoundingClientRect().bottom - top)
    .sort((a, b) => a - b);
}

export async function downloadReportPdf(el: HTMLElement, fileName: string) {
  const [{ toCanvas }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
  await waitForAssets(el);

  const widthPx = el.offsetWidth;
  const heightPx = el.scrollHeight;
  const pixelRatio = Math.min(2, MAX_CANVAS_PX / Math.max(1, heightPx));
  const canvas = await toCanvas(el, { pixelRatio, backgroundColor: "#ffffff", width: widthPx, height: heightPx });
  const ratio = canvas.width / widthPx;

  const mmPerPx = (PAGE_W_MM - 2 * MARGIN_MM) / widthPx;
  const pagePx = (PAGE_H_MM - 2 * MARGIN_MM) / mmPerPx;
  const breaks = safeBreaks(el);

  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
  let start = 0;
  let first = true;
  while (start < heightPx - 1) {
    let end = Math.min(heightPx, start + pagePx);
    if (end < heightPx) {
      const fits = breaks.filter((b) => b > start + pagePx * 0.3 && b <= end);
      if (fits.length) end = fits[fits.length - 1];
    }

    const slice = document.createElement("canvas");
    slice.width = canvas.width;
    slice.height = Math.max(1, Math.round((end - start) * ratio));
    const ctx = slice.getContext("2d");
    if (!ctx) throw new Error("Canvas not supported");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, slice.width, slice.height);
    ctx.drawImage(canvas, 0, Math.round(start * ratio), canvas.width, slice.height, 0, 0, slice.width, slice.height);

    if (!first) pdf.addPage();
    pdf.addImage(
      slice.toDataURL("image/jpeg", 0.95),
      "JPEG",
      MARGIN_MM,
      MARGIN_MM,
      PAGE_W_MM - 2 * MARGIN_MM,
      (end - start) * mmPerPx
    );
    first = false;
    start = end;
  }

  pdf.save(fileName);
}
