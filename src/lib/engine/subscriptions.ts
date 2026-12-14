export interface Merchant {
  id: string;
  name: string;
  aliases: string[];
  policy: string;
  channel: string;
  odds: "high" | "medium" | "low";
  tip: string;
}

export const MERCHANTS: Merchant[] = [
  { id: "amazon_prime", name: "Amazon Prime", aliases: ["amazon prime", "prime"], policy: "Amazon usually refunds Prime fees in full if you haven't used any Prime benefits since the charge.", channel: "amazon.com → Your Account → Prime Membership → End membership", odds: "high", tip: "Ask for a full refund of the latest charge and state you haven't used benefits." },
  { id: "adobe", name: "Adobe", aliases: ["adobe", "creative cloud", "photoshop", "acrobat"], policy: "Adobe gives a full refund if you cancel within 14 days. After that, annual plans paid monthly can carry an early-termination fee, which support often waives on request.", channel: "account.adobe.com → Plans → Cancel, or Adobe chat support", odds: "medium", tip: "Ask for the early-termination fee to be waived and cite any unclear renewal notice." },
  { id: "apple", name: "Apple (App Store / iCloud)", aliases: ["apple", "app store", "icloud", "apple music", "apple tv"], policy: "Apple reviews refund requests for App Store and subscription charges, usually within 90 days of the charge.", channel: "reportaproblem.apple.com", odds: "high", tip: "Pick “I didn't mean to subscribe” or “Item didn't work as expected”." },
  { id: "google_play", name: "Google Play", aliases: ["google play", "play store", "youtube premium", "google one"], policy: "Google Play may refund within 48 hours of purchase; after that the developer decides, and Recoup writes to them directly.", channel: "play.google.com → Account → Order history → Request a refund", odds: "medium", tip: "Request quickly and mention accidental renewal." },
  { id: "netflix", name: "Netflix", aliases: ["netflix"], policy: "Netflix generally doesn't refund partial months, but it refunds charges you didn't authorize or that came after you cancelled.", channel: "help.netflix.com → Contact us", odds: "low", tip: "Strongest case: charged after cancelling, or duplicate charges." },
  { id: "spotify", name: "Spotify", aliases: ["spotify"], policy: "Spotify doesn't usually refund partial periods, but it refunds unexpected renewals and duplicate charges on request.", channel: "support.spotify.com → Contact", odds: "medium", tip: "Mention when you cancelled or that the renewal wasn't clearly communicated." },
  { id: "disney_plus", name: "Disney+", aliases: ["disney+", "disney plus", "disney"], policy: "Disney+ doesn't typically refund partial periods, but it reviews unexpected annual renewals.", channel: "help.disneyplus.com → Contact us", odds: "low", tip: "Annual renewals you didn't expect are the best case." },
  { id: "microsoft", name: "Microsoft 365 / Xbox", aliases: ["microsoft", "office 365", "microsoft 365", "xbox", "game pass"], policy: "Microsoft refunds annual subscriptions cancelled within 30 days of the charge, and partial refunds may be possible after that.", channel: "account.microsoft.com → Services & subscriptions", odds: "high", tip: "Cancel recurring billing first, then request the refund." },
  { id: "audible", name: "Audible", aliases: ["audible"], policy: "Audible often refunds the most recent membership charge if you haven't used the credit.", channel: "audible.com → Account → Contact us", odds: "high", tip: "Mention the credit is unused." },
  { id: "gym", name: "Gym membership", aliases: ["gym", "planet fitness", "puregym", "24 hour fitness", "equinox", "la fitness", "anytime fitness"], policy: "Gym contracts vary. Many US states and the UK allow cancelling for relocation, medical reasons or unfair terms, and charges after a valid cancellation must be refunded.", channel: "Written letter or email to the club manager (keep proof)", odds: "medium", tip: "Send a written cancellation and dispute any charge after that date." },
];

export function findMerchant(text: string): Merchant | undefined {
  const lower = text.toLowerCase();
  let best: { m: Merchant; len: number } | undefined;
  for (const m of MERCHANTS) {
    for (const a of m.aliases) {
      const re = new RegExp(`(^|[^a-z])${a.replace(/[+]/g, "\\+")}([^a-z]|$)`);
      if (re.test(lower) && (!best || a.length > best.len)) best = { m, len: a.length };
    }
  }
  return best?.m;
}
