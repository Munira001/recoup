const LOGOS: [RegExp, string][] = [
  [/ryanair/i, "ryanair"],
  [/british airways|\bBA\d/i, "britishairways"],
  [/easyjet|\bU2\d/i, "easyjet"],
  [/lufthansa|\bLH\d/i, "lufthansa"],
  [/\bKLM\b|\bKL\d/i, "klm"],
  [/air france|\bAF\d/i, "airfrance"],
  [/wizz/i, "wizzair"],
  [/aer lingus|\bEI\d/i, "aerlingus"],
  [/adobe/i, "adobe"],
  [/netflix/i, "netflix"],
  [/spotify/i, "spotify"],
  [/amazon|prime video|\bprime\b/i, "amazon"],
  [/apple|app store|icloud/i, "apple"],
  [/google play|google one/i, "googleplay"],
  [/youtube/i, "youtube"],
  [/disney/i, "disneyplus"],
  [/microsoft|xbox|game pass/i, "microsoft"],
  [/audible/i, "audible"],
  [/hulu/i, "hulu"],
  [/hbo|^max\b/i, "hbomax"],
  [/paramount/i, "paramountplus"],
  [/chatgpt|openai/i, "openai"],
  [/peloton/i, "peloton"],
  [/uber/i, "uber"],
  [/doordash|dashpass/i, "doordash"],
  [/linkedin/i, "linkedin"],
  [/dropbox/i, "dropbox"],
  [/duolingo/i, "duolingo"],
];

export function logoFor(...names: (string | null | undefined)[]) {
  for (const n of names) {
    const hit = n && LOGOS.find(([re]) => re.test(n));
    if (hit) return `/logos/${hit[1]}.svg`;
  }
}

export default function BrandLogo({ name, className = "h-1/2 w-1/2" }: { name: string; className?: string }) {
  const src = logoFor(name);
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={`${name} logo`} draggable={false} className={`object-contain ${className}`} />;
  }
  return <span className="text-[22px] font-semibold tracking-[-0.03em] text-black/70">{name.trim().charAt(0).toUpperCase()}</span>;
}
