import { escapeHtml } from "@/lib/email/escape";
import { formatDate } from "@/lib/format";
import { buildQrMatrix } from "@/lib/qr";

export interface TicketData {
  eventName: string;
  fullName: string;
  ticketCategoryName: string;
  registrationCode: string;
  eventDate: Date;
  startTime: string;
  endTime: string;
  where: string;
  /** What the QR code contains: the registration's confirmation link. */
  qrValue: string;
}

const WIDTH = 720;
const HEIGHT = 344;
const QR_SIZE = 220;

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** A self-contained, printable SVG ticket. All text is escaped because names and event titles are user input. */
export function buildTicketSvg(data: TicketData): string {
  const qr = buildQrMatrix(data.qrValue);
  const scale = QR_SIZE / qr.size;
  const text = (value: string, max: number) => escapeHtml(truncate(value, max));

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" font-family="Arial, Helvetica, sans-serif">
  <rect width="${WIDTH}" height="${HEIGHT}" rx="18" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <rect width="${WIDTH}" height="64" rx="18" fill="#4f46e5"/>
  <rect y="40" width="${WIDTH}" height="24" fill="#4f46e5"/>
  <text x="32" y="40" font-size="22" font-weight="bold" fill="#ffffff">${text(data.eventName, 42)}</text>
  <text x="32" y="106" font-size="12" fill="#64748b">ATTENDEE</text>
  <text x="32" y="130" font-size="22" font-weight="bold" fill="#0f172a">${text(data.fullName, 30)}</text>
  <text x="32" y="168" font-size="12" fill="#64748b">TICKET</text>
  <text x="32" y="190" font-size="16" fill="#0f172a">${text(data.ticketCategoryName, 36)}</text>
  <text x="32" y="224" font-size="12" fill="#64748b">WHEN</text>
  <text x="32" y="246" font-size="15" fill="#0f172a">${text(`${formatDate(data.eventDate)}, ${data.startTime} - ${data.endTime}`, 44)}</text>
  <text x="32" y="276" font-size="12" fill="#64748b">WHERE</text>
  <text x="32" y="298" font-size="15" fill="#0f172a">${text(data.where, 46)}</text>
  <line x1="470" y1="84" x2="470" y2="308" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 6"/>
  <g transform="translate(486 84) scale(${scale.toFixed(4)})">
    <rect width="${qr.size}" height="${qr.size}" fill="#ffffff"/>
    <path d="${qr.pathData}" fill="#0f172a"/>
  </g>
  <text x="596" y="326" text-anchor="middle" font-size="14" font-weight="bold" letter-spacing="2" fill="#0f172a">${escapeHtml(data.registrationCode)}</text>
</svg>
`;
}
