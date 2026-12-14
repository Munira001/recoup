export type Category = "subscription" | "order" | "food" | "freelance";

export interface Merchant {
  id: string;
  category?: Category;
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
  { id: "dashpass", name: "DoorDash DashPass", aliases: ["dashpass"], policy: "DoorDash refunds a DashPass charge if you cancel before using any benefits in the new period.", channel: "DoorDash app → Account → Help", odds: "high", tip: "Ask right away and say you haven't ordered since the renewal.", cancel: "DoorDash app → Account → DashPass → End subscription" },
  { id: "linkedin", name: "LinkedIn Premium", aliases: ["linkedin premium", "linkedin"], policy: "LinkedIn generally doesn't refund, but it reviews renewals you didn't expect, especially if you cancel quickly, and EU/UK customers have cooling-off rights on new subscriptions.", channel: "linkedin.com/help → Contact us", odds: "medium", tip: "Ask within a few days of the renewal and say you haven't used Premium features.", cancel: "linkedin.com → Me → Premium features → Manage Premium account → Cancel" },
  { id: "canva", name: "Canva Pro", aliases: ["canva"], policy: "Canva often refunds a renewal if you contact it soon after the charge and haven't used Pro features.", channel: "canva.com/help → Contact us", odds: "medium", tip: "Mention you haven't used Pro features since the renewal.", cancel: "canva.com → Settings → Billing & plans → Cancel subscription" },
  { id: "dropbox", name: "Dropbox", aliases: ["dropbox"], policy: "Dropbox refunds within 30 days for annual plans in many regions and where required by law.", channel: "dropbox.com/support → Contact", odds: "medium", tip: "Ask within 30 days of an annual renewal.", cancel: "dropbox.com → Settings → Plan → Cancel plan" },
  { id: "duolingo", name: "Duolingo Super", aliases: ["duolingo"], policy: "Duolingo refunds depend on where you subscribed: Apple and Google handle app-store purchases, and web purchases go to Duolingo support.", channel: "Apple or Google Play if bought in the app, otherwise support.duolingo.com", odds: "medium", tip: "Request through the store you paid with.", cancel: "Your app store's subscriptions page, or duolingo.com → Settings → Subscription" },
  { id: "tinder", name: "Tinder", aliases: ["tinder"], policy: "Tinder subscriptions and in-app purchases bought through Apple or Google are refunded by that store. Web purchases go to Tinder support, and EU/UK users have a 14-day cooling-off right on new purchases.", channel: "Apple or Google Play if bought in the app, otherwise help.tinder.com → Submit a request", odds: "medium", tip: "Request quickly, and say you didn't mean to renew or haven't used the features.", cancel: "Your app store's subscriptions page (deleting the app doesn't cancel)" },
  { id: "bumble", name: "Bumble", aliases: ["bumble"], policy: "Bumble refunds go through Apple or Google if you paid in the app. Web purchases go to Bumble support, and EU/UK users have a 14-day cooling-off right on new purchases.", channel: "Apple or Google Play if bought in the app, otherwise bumble.com/help", odds: "medium", tip: "Ask within a few days of the renewal and say you haven't used Premium features.", cancel: "Your app store's subscriptions page (deleting the app doesn't cancel)" },
  { id: "hinge", name: "Hinge", aliases: ["hinge"], policy: "Hinge+ and HingeX refunds go through Apple or Google if you paid in the app. Web purchases go to Hinge support, and EU/UK users have a 14-day cooling-off right on new purchases.", channel: "Apple or Google Play if bought in the app, otherwise help.hinge.co", odds: "medium", tip: "Request quickly and mention an unexpected renewal.", cancel: "Your app store's subscriptions page (deleting the app doesn't cancel)" },
  { id: "grindr", name: "Grindr", aliases: ["grindr"], policy: "Grindr XTRA and Unlimited refunds go through Apple or Google if you paid in the app. Web purchases go to Grindr support.", channel: "Apple or Google Play if bought in the app, otherwise help.grindr.com", odds: "medium", tip: "Request quickly and mention an unexpected renewal.", cancel: "Your app store's subscriptions page (deleting the app doesn't cancel)" },
  { id: "match", name: "Match.com", aliases: ["match.com", "match com"], policy: "Match subscriptions renew automatically. Match reviews refund requests for unexpected renewals, and EU/UK users have a 14-day cooling-off right on new subscriptions.", channel: "match.com → Settings → Contact us", odds: "low", tip: "Cancel first, then ask for the renewal back citing a missing reminder.", cancel: "match.com → Settings → Manage subscription → Cancel" },
  { id: "badoo", name: "Badoo", aliases: ["badoo"], policy: "Badoo Premium and credits bought in the app are refunded through Apple or Google. Web purchases go to Badoo support.", channel: "Apple or Google Play if bought in the app, otherwise badoo.com/help", odds: "medium", tip: "Request quickly and say you didn't intend to renew.", cancel: "Your app store's subscriptions page" },
  { id: "okcupid", name: "OkCupid", aliases: ["okcupid"], policy: "OkCupid refunds go through Apple or Google if you paid in the app. Web purchases go to OkCupid support.", channel: "Apple or Google Play if bought in the app, otherwise help.okcupid.com", odds: "medium", tip: "Request quickly and mention an unexpected renewal.", cancel: "Your app store's subscriptions page" },

  { id: "amazon_order", category: "order", name: "Amazon", aliases: ["amazon", "amazon.com", "amazon order", "amazon package"], policy: "Amazon refunds most items returned within 30 days, plus orders that never arrive or arrive damaged. For third-party sellers, the A-to-z Guarantee covers you if the seller doesn't fix it within 2 business days.", channel: "amazon.com → Your Orders → Problem with order", odds: "high", tip: "Report it from the order page first. If a third-party seller doesn't respond, file an A-to-z Guarantee claim.", cancel: "amazon.com → Your Orders → Cancel items (before it ships)" },
  { id: "ebay", category: "order", name: "eBay", aliases: ["ebay"], policy: "The eBay Money Back Guarantee covers items that don't arrive, are faulty or don't match the listing. Ask the seller first; if they don't fix it within 3 business days, ask eBay to step in.", channel: "ebay.com → Purchase history → I didn't receive it / Return this item", odds: "high", tip: "Open the request within 30 days of the latest estimated delivery date.", cancel: "ebay.com → Purchase history → Cancel this order" },
  { id: "etsy", category: "order", name: "Etsy", aliases: ["etsy"], policy: "Etsy Purchase Protection refunds eligible orders that don't arrive, arrive damaged or don't match the listing. Message the seller first; if it isn't solved within 48 hours, open a case with Etsy.", channel: "etsy.com → Purchases → Help with order", odds: "high", tip: "Keep the conversation on Etsy messages and add photos.", cancel: "etsy.com → Purchases → Help with order → Cancel" },
  { id: "aliexpress", category: "order", name: "AliExpress", aliases: ["aliexpress", "ali express"], policy: "AliExpress Buyer Protection refunds orders that don't arrive by the delivery deadline or don't match the description. Open a dispute from the order before protection ends.", channel: "aliexpress.com → My Orders → Open dispute", odds: "high", tip: "Open the dispute before the protection countdown on the order ends, with photos.", cancel: "aliexpress.com → My Orders → Cancel order" },
  { id: "temu", category: "order", name: "Temu", aliases: ["temu"], policy: "Temu accepts returns on most items within 90 days and refunds orders that are missing, damaged or never arrive.", channel: "temu.com → Your orders → Return/Refund", odds: "high", tip: "Start the refund from the order page and add photos.", cancel: "temu.com → Your orders → Cancel items" },
  { id: "shein", category: "order", name: "SHEIN", aliases: ["shein"], policy: "SHEIN refunds items that are missing, damaged or wrong, and accepts returns within the return window shown on your order.", channel: "shein.com → My Orders → Return item / Support", odds: "medium", tip: "Report missing or damaged items quickly with photos of the parcel.", cancel: "shein.com → My Orders → Cancel" },
  { id: "walmart", category: "order", name: "Walmart", aliases: ["walmart"], policy: "Walmart accepts most returns within 90 days and refunds online orders that are missing or damaged.", channel: "walmart.com → Purchase history → Start a return", odds: "high", tip: "Start the return or report from the order in your purchase history.", cancel: "walmart.com → Purchase history → Cancel" },
  { id: "jumia", category: "order", name: "Jumia", aliases: ["jumia"], policy: "Jumia accepts returns of eligible items within a short window after delivery (usually 7 days) and refunds orders that are wrong, damaged or never delivered.", channel: "Jumia app → Account → Orders → Request a return, or the Jumia Help Center", odds: "medium", tip: "Act fast because the return window is short. Keep photos of the item and packaging.", cancel: "Jumia app → Orders → Cancel item (before it ships)" },
  { id: "konga", category: "order", name: "Konga", aliases: ["konga"], policy: "Konga accepts returns of eligible items reported soon after delivery and refunds orders that are wrong, damaged or never delivered.", channel: "Konga app → My Orders → Return/Help, or Konga customer care", odds: "medium", tip: "Report it as soon as it arrives, with photos.", cancel: "Konga app → My Orders → Cancel" },
  { id: "takealot", category: "order", name: "Takealot", aliases: ["takealot"], policy: "Takealot accepts most returns within 30 days of delivery and refunds damaged, defective or wrong items.", channel: "takealot.com → Account → Returns", odds: "high", tip: "Log the return online and keep the original packaging.", cancel: "takealot.com → Account → Orders → Cancel" },
  { id: "mercadolibre", category: "order", name: "Mercado Libre", aliases: ["mercado libre", "mercadolibre", "mercado livre"], policy: "Mercado Libre's Compra Protegida refunds purchases that don't arrive or don't match the listing.", channel: "Mercado Libre → Mis compras → Tengo un problema", odds: "high", tip: "Open the claim from the purchase and add photos.", cancel: "Mercado Libre → Mis compras → Cancelar compra" },
  { id: "vinted", category: "order", name: "Vinted", aliases: ["vinted"], policy: "Vinted Buyer Protection refunds items that don't arrive or are significantly not as described, but you must report it within 2 days of delivery.", channel: "Vinted app → the order → I have an issue", odds: "medium", tip: "Report within 2 days of delivery, before the order completes automatically.", cancel: "Vinted app → the order → Cancel" },
  { id: "fb_marketplace", category: "order", name: "Facebook Marketplace", aliases: ["facebook marketplace", "marketplace"], policy: "Facebook Marketplace Purchase Protection only covers orders paid through Facebook checkout. If you paid by cash or bank transfer, your bank or payment app is the route.", channel: "Facebook → Marketplace → Your account → Purchases → Get help", odds: "low", tip: "If you paid by card or PayPal, ask them to reverse it as goods not received.", cancel: "Facebook → Marketplace → Purchases" },

  { id: "ubereats", category: "food", name: "Uber Eats", aliases: ["uber eats", "ubereats"], policy: "Uber Eats refunds missing, wrong or poor-quality items reported in the app soon after the order.", channel: "Uber Eats app → Orders → the order → Help", odds: "high", tip: "Report within a day, with photos.", cancel: "Uber Eats app → the order → Cancel (before the restaurant accepts)" },
  { id: "doordash", category: "food", name: "DoorDash", aliases: ["doordash", "door dash"], policy: "DoorDash refunds or credits missing, incorrect or never-delivered orders reported in the app.", channel: "DoorDash app → Orders → Help", odds: "high", tip: "Report right away and ask for a refund to your card rather than credits.", cancel: "DoorDash app → the order → Cancel" },
  { id: "deliveroo", category: "food", name: "Deliveroo", aliases: ["deliveroo"], policy: "Deliveroo refunds or credits missing, wrong or damaged items reported in the app soon after delivery.", channel: "Deliveroo app → Account → Order history → Get help", odds: "high", tip: "Report soon after delivery and ask for a refund to your card.", cancel: "Deliveroo app → the order → Get help → Cancel" },
  { id: "justeat", category: "food", name: "Just Eat", aliases: ["just eat", "justeat", "skip the dishes", "skipthedishes"], policy: "Just Eat refunds missing or wrong items and undelivered orders reported through its help centre.", channel: "Just Eat app → Orders → Help", odds: "medium", tip: "Report it the same day with photos.", cancel: "Just Eat app → the order → Help → Cancel" },
  { id: "glovo", category: "food", name: "Glovo", aliases: ["glovo"], policy: "Glovo refunds missing or wrong items and undelivered orders reported in the app.", channel: "Glovo app → Orders → Help", odds: "medium", tip: "Use the in-app chat right after delivery, with photos.", cancel: "Glovo app → the order → Help → Cancel" },
  { id: "boltfood", category: "food", name: "Bolt Food", aliases: ["bolt food"], policy: "Bolt Food refunds missing or wrong items and undelivered orders reported in the app.", channel: "Bolt Food app → Orders → Help", odds: "medium", tip: "Report it in the app soon after delivery, with photos.", cancel: "Bolt Food app → the order → Cancel" },
  { id: "chowdeck", category: "food", name: "Chowdeck", aliases: ["chowdeck"], policy: "Chowdeck support handles missing, wrong or undelivered orders and refunds them to your wallet or card.", channel: "Chowdeck app → Orders → Help, or in-app support chat", odds: "medium", tip: "Report it right away with photos and ask for a refund to your card.", cancel: "Chowdeck app → the order → Help" },
  { id: "grubhub", category: "food", name: "Grubhub", aliases: ["grubhub", "seamless"], policy: "Grubhub refunds or credits missing, wrong or never-delivered orders reported through its help centre.", channel: "Grubhub app → Orders → Get help", odds: "high", tip: "Report it right away and ask for a refund to your card.", cancel: "Grubhub app → the order → Cancel" },
  { id: "swiggy", category: "food", name: "Swiggy", aliases: ["swiggy"], policy: "Swiggy refunds missing or wrong items and undelivered orders reported in the app.", channel: "Swiggy app → Orders → Help", odds: "medium", tip: "Use in-app chat right after delivery, with photos.", cancel: "Swiggy app → the order → Help → Cancel" },
  { id: "zomato", category: "food", name: "Zomato", aliases: ["zomato"], policy: "Zomato refunds missing or wrong items and undelivered orders reported in the app.", channel: "Zomato app → Orders → Help", odds: "medium", tip: "Use in-app chat right after delivery, with photos.", cancel: "Zomato app → the order → Help → Cancel" },
  { id: "talabat", category: "food", name: "talabat", aliases: ["talabat"], policy: "talabat refunds missing or wrong items and undelivered orders reported in the app.", channel: "talabat app → Orders → Get help", odds: "medium", tip: "Report it in the app right after delivery, with photos.", cancel: "talabat app → the order → Get help" },

  { id: "upwork", category: "freelance", name: "Upwork", aliases: ["upwork"], policy: "On fixed-price contracts the client funds escrow first, and a submitted milestone is released automatically after 14 days unless the client disputes it. Hourly contracts get Payment Protection for time logged in the Upwork desktop app. Disputes go to Upwork mediation.", channel: "upwork.com → the contract → Request payment, or open a dispute with Upwork Support", odds: "high", tip: "Keep all messages, files and payments on Upwork. Off-platform payments aren't protected.", cancel: "upwork.com → the contract → End contract" },
  { id: "fiverr", category: "freelance", name: "Fiverr", aliases: ["fiverr"], policy: "Fiverr collects payment up front. An order completes automatically 3 days after you deliver unless the buyer asks for a revision, and the Resolution Center handles disputes.", channel: "fiverr.com → the order → Resolution Center, or Fiverr Customer Support", odds: "high", tip: "Deliver through the order page so the 3-day auto-complete starts.", cancel: "fiverr.com → the order → Resolution Center" },
  { id: "freelancer_com", category: "freelance", name: "Freelancer.com", aliases: ["freelancer.com", "freelancer com"], policy: "Freelancer.com Milestone Payments hold the client's money until it's released, and its Dispute Resolution Service decides contested milestones.", channel: "freelancer.com → the project → Milestones → Dispute", odds: "medium", tip: "Ask the client to create a milestone before you start work.", cancel: "freelancer.com → the project → End project" },
  { id: "peopleperhour", category: "freelance", name: "PeoplePerHour", aliases: ["peopleperhour", "people per hour"], policy: "PeoplePerHour holds project funds in escrow and offers dispute resolution if a buyer won't release payment.", channel: "peopleperhour.com → the project → Dispute", odds: "medium", tip: "Make sure the buyer funds escrow before you start.", cancel: "peopleperhour.com → the project → Cancel" },
  { id: "toptal", category: "freelance", name: "Toptal", aliases: ["toptal"], policy: "Toptal bills the client and pays you on its own schedule, so late payments go to Toptal's talent support rather than the client.", channel: "Toptal talent portal → Support", odds: "medium", tip: "Give the invoice period and hours approved.", cancel: "Toptal talent portal → Support" },
];

const STOPWORDS = new Set(["i", "they", "it", "my", "the", "a", "an", "this", "that", "subscription", "monthly", "annual", "yearly", "streaming", "app", "membership", "company", "someone", "he", "she", "we", "you", "was", "restaurant", "store", "shop", "seller", "online", "order", "package", "food"]);

export function extractMerchantName(text: string): string | undefined {
  const name = "([A-Za-z0-9][\\w+&.'-]*(?:\\s+[A-Z0-9][\\w+&.'-]*){0,2})";
  const patterns = [
    new RegExp(`\\b(?:charged|billed) by\\s+${name}`),
    new RegExp(`\\bmy\\s+${name}\\s+(?:subscription|membership|plan|account|renewal|order|package|parcel|delivery)`, "i"),
    new RegExp(`\\b(?:ordered|bought|purchased|order|package|parcel|delivery|item|meal|food)\\s+(?:\\w+\\s+){0,4}?from\\s+${name}`),
    new RegExp(`\\b(?:cancel|unsubscribe from)\\s+(?:my\\s+)?${name}`, "i"),
    new RegExp(`^${name}\\s+(?:charged|billed|renewed|took|overcharged|never|didn't|didnt|won't|sent)`),
  ];
  for (const re of patterns) {
    const n = text.match(re)?.[1]?.replace(/\s+(now|please|today|for|me|asap|subscription|membership|plan|account)\b.*$/i, "").trim();
    if (n && !STOPWORDS.has(n.toLowerCase().split(/\s+/)[0])) return n.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return undefined;
}

const GENERIC: Record<Category, (n: string) => Omit<Merchant, "id" | "name" | "aliases">> = {
  subscription: (n) => ({
    policy: "Charges after a valid cancellation, charges you didn't authorize and duplicate charges should be refunded under consumer law in most countries. If the merchant refuses, your card issuer or payment provider can reverse the charge (a chargeback).",
    channel: `${n}'s help center → Contact support, or reply to the billing email`,
    odds: "medium",
    tip: "Give the date you cancelled (or that you never agreed), and keep screenshots.",
    cancel: `${n} account settings → Subscription or Billing → Cancel. Screenshot the confirmation.`,
  }),
  order: (n) => ({
    policy: "Sellers must refund goods that never arrive, arrive damaged or aren't as described under consumer law in most countries. If the seller refuses, your card issuer, PayPal or payment app can reverse the payment as goods not received or not as described.",
    channel: `${n}'s order page or customer support`,
    odds: "medium",
    tip: "Keep the order number, photos of the item and packaging, and the delivery tracking.",
    cancel: `${n} → your order → Cancel (before it ships)`,
  }),
  food: (n) => ({
    policy: "Missing, wrong or undelivered food orders and overcharges should be refunded. Report it to the restaurant or delivery app right away. If they refuse, your card issuer can reverse the charge.",
    channel: `${n}'s app or the restaurant manager (keep your receipt)`,
    odds: "medium",
    tip: "Report it the same day with photos and the receipt, and say exactly what was wrong.",
    cancel: `${n} → the order → Help`,
  }),
  freelance: (n) => ({
    policy: "Freelance platforms protect payments made through them: use the platform's payment request and dispute process first. If the client still won't pay, send a formal demand.",
    channel: `${n} → the contract → Request payment or Dispute`,
    odds: "medium",
    tip: "Keep all messages, files and payments on the platform.",
    cancel: `${n} → the contract → End contract`,
  }),
};

export function genericMerchant(name: string, category: Category = "subscription"): Merchant {
  return { id: "other", category, name, aliases: [], ...GENERIC[category](name) };
}

export function categoryOf(m?: Merchant): Category {
  return m?.category ?? "subscription";
}

export function categoryFromText(text: string): Category | undefined {
  if (/\b(restaurant|food|meal|takeaway|takeout|pizza|burger|cafe|café|delivery app|rider|courier brought)\b/i.test(text)) return "food";
  if (/\b(order|ordered|package|parcel|item|items|delivered|delivery|arrived|damaged|broken|defective|faulty|wrong (?:item|size|colou?r)|not as described|seller|bought|purchased|return(?:ed)?)\b/i.test(text)) return "order";
}

export function resolveMerchant(f: Record<string, string>): Merchant | undefined {
  return MERCHANTS.find((m) => m.id === f.merchant) ?? (f.merchantName ? genericMerchant(f.merchantName, (f.category as Category) || "subscription") : undefined);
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
