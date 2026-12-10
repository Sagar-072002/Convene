import QRCode from "qrcode";

export interface QrMatrix {
  /** Number of modules (squares) along each side, including the quiet zone. */
  size: number;
  /** SVG path data that draws every dark module as a 1x1 square. */
  pathData: string;
}

const QUIET_ZONE = 2;

/**
 * Builds a QR code as plain SVG path data, so it can be drawn with ordinary SVG elements
 * (no raw HTML injection) both on a page and inside a downloadable ticket.
 */
export function buildQrMatrix(text: string): QrMatrix {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const moduleCount = qr.modules.size;
  const commands: string[] = [];

  for (let row = 0; row < moduleCount; row++) {
    for (let column = 0; column < moduleCount; column++) {
      if (qr.modules.get(row, column)) {
        commands.push(`M${column + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`);
      }
    }
  }
  return { size: moduleCount + QUIET_ZONE * 2, pathData: commands.join("") };
}
