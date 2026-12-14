export interface Merchant {
  id: string;
  name: string;
  aliases: string[];
  policy: string;
  channel: string;
  odds: "high" | "medium" | "low";
  tip: string;
  cancel: string;
}

export const MERCHANTS: Merchant[] = [
  { id: "amazon_prime", name: "Amazon Prime", aliases: ["amazon prime", "prime"], policy: "Amazon usually refunds Prime fees in full if you haven't used any Prime benefits since the charge.", channel: "amazon.com → Your Account → Prime Membership → End membership", odds: "high", tip: "Ask for a full refund of the latest charge and state you haven't used benefits.", cancel: "amazon.com → Account → Prime Membership → End membership" },
  { id: "adobe", name: "Adobe", aliases: ["adobe", "creative cloud", "photoshop", "acrobat"], policy: "Adobe gives a full refund if you cancel within 14 days. After that, annual plans paid monthly can carry an early-termination fee, which support often waives on request.", channel: "account.adobe.com → Plans → Cancel, or Adobe chat support", odds: "medium", tip: "Ask for the early-termination fee to be waived and cite any unclear renewal notice.", cancel: "account.adobe.com → Plans → Manage plan → Cancel plan" },
  { id: "apple", name: "Apple (App Store / iCloud)", aliases: ["apple", "app store", "icloud", "apple music", "apple tv"], policy: "Apple reviews refund requests for App Store and subscription charges, usually within 90 days of the charge.", channel: "reportaproblem.apple.com", odds: "high", tip: "Pick “I didn't mean to subscribe” or “Item didn't work as expected”.", cancel: "iPhone Settings → your name → Subscriptions → pick it → Cancel" },
  { id: "google_play", name: "Google Play", aliases: ["google play", "play store", "youtube premium", "google one"], policy: "Google Play may refund within 48 hours of purchase; after that the developer decides, and Recoup writes to them directly.", channel: "play.google.com → Account → Order history → Request a refund", odds: "medium", tip: "Request quickly and mention accidental renewal.", cancel: "Play Store → profile → Payments & subscriptions → Subscriptions → Cancel" },
  { id: "netflix", name: "Netflix", aliases: ["netflix"], policy: "Netflix generally doesn't refund partial months, but it refunds charges you didn't authorize or that came after you cancelled.", channel: "help.netflix.com → Contact us", odds: "low", tip: "Strongest case: charged after cancelling, or duplicate charges.", cancel: "netflix.com → Account → Cancel membership" },
  { id: "spotify", name: "Spotify", aliases: ["spotify"], policy: "Spotify doesn't usually refund partial periods, but it refunds unexpected renewals and duplicate charges on request.", channel: "support.spotify.com → Contact", odds: "medium", tip: "Mention when you cancelled or that the renewal wasn't clearly communicated.", cancel: "spotify.com/account → Manage your plan → Cancel Premium" },
  { id: "disney_plus", name: "Disney+", aliases: ["disney+", "disney plus", "disney"], policy: "Disney+ doesn't typically refund partial periods, but it reviews unexpected annual renewals.", channel: "help.disneyplus.com → Contact us", odds: "low", tip: "Annual renewals you didn't expect are the best case.", cancel: "disneyplus.com → Profile → Account → Subscription → Cancel" },
  { id: "microsoft", name: "Microsoft 365 / Xbox", aliases: ["microsoft", "office 365", "microsoft 365", "xbox", "game pass"], policy: "Microsoft refunds annual subscriptions cancelled within 30 days of the charge, and partial refunds may be possible after that.", channel: "account.microsoft.com → Services & subscriptions", odds: "high", tip: "Cancel recurring billing first, then request the refund.", cancel: "account.microsoft.com → Services & subscriptions → Manage → Cancel" },
  { id: "audible", name: "Audible", aliases: ["audible"], policy: "Audible often refunds the most recent membership charge if you haven't used the credit.", channel: "audible.com → Account → Contact us", odds: "high", tip: "Mention the credit is unused.", cancel: "audible.com → Account details → Cancel membership" },
  { id: "gym", name: "Gym membership", aliases: ["gym", "planet fitness", "puregym", "24 hour fitness", "equinox", "la fitness", "anytime fitness"], policy: "Gym contracts vary. Many US states and the UK allow cancelling for relocation, medical reasons or unfair terms, and charges after a valid cancellation must be refunded.", channel: "Written letter or email to the club manager (keep proof)", odds: "medium", tip: "Send a written cancellation and dispute any charge after that date.", cancel: "Send written notice to the club (email or letter) and keep proof of the date" },
  { id: "hulu", name: "Hulu", aliases: ["hulu"], policy: "Hulu doesn't usually refund partial months, but it reverses charges made after you cancelled, duplicate charges and unexpected renewals.", channel: "help.hulu.com → Contact us", odds: "medium", tip: "Give the date you cancelled, or point out the duplicate charge.", cancel: "hulu.com/account → Cancel your subscription" },
  { id: "max", name: "Max (HBO)", aliases: ["hbo max", "hbo", "max subscription"], policy: "Max doesn't refund partial periods, but it reviews charges after cancellation and unexpected renewals.", channel: "help.max.com → Contact us", odds: "low", tip: "Strongest case: charged after cancelling or a renewal you weren't told about.", cancel: "max.com → Profile → Subscription → Manage → Cancel" },
  { id: "paramount", name: "Paramount+", aliases: ["paramount+", "paramount plus", "paramount"], policy: "Paramount+ doesn't refund partial periods, but it reverses charges after cancellation and duplicate charges.", channel: "help.paramountplus.com → Contact", odds: "low", tip: "Mention the cancellation date or duplicate charge.", cancel: "paramountplus.com → Account → Cancel subscription" },
  { id: "youtube_tv", name: "YouTube TV", aliases: ["youtube tv"], policy: "YouTube TV may refund charges after cancellation or for service outages on request.", channel: "support.google.com/youtubetv → Contact us", odds: "medium", tip: "Ask for a refund of the latest period and mention when you stopped using it.", cancel: "tv.youtube.com → Settings → Membership → Cancel" },
  { id: "chatgpt", name: "ChatGPT Plus (OpenAI)", aliases: ["chatgpt plus", "chatgpt", "openai"], policy: "OpenAI's terms say subscription fees are non-refundable except where required by law, but it reviews accidental renewals and duplicate charges, and EU/UK customers have a 14-day cooling-off right on new subscriptions.", channel: "help.openai.com → chat bubble → Billing", odds: "medium", tip: "If you're in the EU or UK and subscribed within 14 days, cite your cooling-off right.", cancel: "chatgpt.com → Settings → Account → Manage subscription → Cancel" },
  { id: "peloton", name: "Peloton", aliases: ["peloton"], policy: "Peloton App memberships aren't refunded for partial months, but charges after cancellation and duplicate charges are reversed.", channel: "support.onepeloton.com → Contact us", odds: "low", tip: "Give the cancellation date and ask for the charge to be reversed.", cancel: "onepeloton.com → Profile → Subscriptions → Cancel" },
  { id: "uber_one", name: "Uber One", aliases: ["uber one", "uber"], policy: "Uber refunds Uber One fees if you haven't used any membership benefits since the charge.", channel: "Uber app → Account → Uber One → Help", odds: "high", tip: "Say you haven't used any benefits since the charge.", cancel: "Uber app → Account → Uber One → Manage membership → End membership" },
  { id: "dashpass", name: "DoorDash DashPass", aliases: ["dashpass", "doordash"], policy: "DoorDash refunds a DashPass charge if you cancel before using any benefits in the new period.", channel: "DoorDash app → Account → Help", odds: "high", tip: "Ask right away and say you haven't ordered since the renewal.", cancel: "DoorDash app → Account → DashPass → End subscription" },
  { id: "linkedin", name: "LinkedIn Premium", aliases: ["linkedin premium", "linkedin"], policy: "LinkedIn generally doesn't refund, but it reviews renewals you didn't expect, especially if you cancel quickly, and EU/UK customers have cooling-off rights on new subscriptions.", channel: "linkedin.com/help → Contact us", odds: "medium", tip: "Ask within a few days of the renewal and say you haven't used Premium features.", cancel: "linkedin.com → Me → Premium features → Manage Premium account → Cancel" },
  { id: "canva", name: "Canva Pro", aliases: ["canva"], policy: "Canva often refunds a renewal if you contact it soon after the charge and haven't used Pro features.", channel: "canva.com/help → Contact us", odds: "medium", tip: "Mention you haven't used Pro features since the renewal.", cancel: "canva.com → Settings → Billing & plans → Cancel subscription" },
  { id: "dropbox", name: "Dropbox", aliases: ["dropbox"], policy: "Dropbox refunds within 30 days for annual plans in many regions and where required by law.", channel: "dropbox.com/support → Contact", odds: "medium", tip: "Ask within 30 days of an annual renewal.", cancel: "dropbox.com → Settings → Plan → Cancel plan" },
  { id: "duolingo", name: "Duolingo Super", aliases: ["duolingo"], policy: "Duolingo refunds depend on where you subscribed: Apple and Google handle app-store purchases, and web purchases go to Duolingo support.", channel: "Apple or Google Play if bought in the app, otherwise support.duolingo.com", odds: "medium", tip: "Request through the store you paid with.", cancel: "Your app store's subscriptions page, or duolingo.com → Settings → Subscription" },
];

const STOPWORDS = new Set(["i", "they", "it", "my", "the", "a", "an", "this", "that", "subscription", "monthly", "annual", "yearly", "streaming", "app", "membership", "company", "someone", "he", "she", "we", "you", "was"]);

export function extractMerchantName(text: string): string | undefined {
  const name = "([A-Za-z0-9][\\w+&.'-]*(?:\\s+[A-Z0-9][\\w+&.'-]*){0,2})";
  const patterns = [
    new RegExp(`\\b(?:charged|billed) by\\s+${name}`),
    new RegExp(`\\bmy\\s+${name}\\s+(?:subscription|membership|plan|account|renewal)`, "i"),
    new RegExp(`\\b(?:cancel|unsubscribe from)\\s+(?:my\\s+)?${name}`, "i"),
    new RegExp(`^${name}\\s+(?:charged|billed|renewed|took)`),
  ];
  for (const re of patterns) {
    const n = text.match(re)?.[1]?.replace(/\s+(now|please|today|for|me|asap|subscription|membership|plan|account)\b.*$/i, "").trim();
    if (n && !STOPWORDS.has(n.toLowerCase().split(/\s+/)[0])) return n.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return undefined;
}

export function genericMerchant(name: string): Merchant {
  return {
    id: "other",
    name,
    aliases: [],
    policy: "Charges made after a valid cancellation, charges you didn't authorize and duplicate charges must be refunded under consumer law in the US, UK and EU. If the merchant refuses, your card issuer can reverse the charge (a chargeback).",
    channel: `${name}'s help center → Contact support, or reply to the billing email`,
    odds: "medium",
    tip: "Give the date you cancelled (or that you never agreed), and keep screenshots.",
    cancel: `${name} account settings → Subscription or Billing → Cancel. Screenshot the confirmation.`,
  };
}

export function resolveMerchant(f: Record<string, string>): Merchant | undefined {
  return MERCHANTS.find((m) => m.id === f.merchant) ?? (f.merchantName ? genericMerchant(f.merchantName) : undefined);
}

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
