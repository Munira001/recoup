export interface Airport {
  iata: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
}

const RAW: [string, string, string, number, number][] = [
  ["LHR", "London", "GB", 51.47, -0.4543],
  ["LGW", "London", "GB", 51.1537, -0.1821],
  ["STN", "London", "GB", 51.885, 0.235],
  ["LTN", "London", "GB", 51.8747, -0.3683],
  ["MAN", "Manchester", "GB", 53.3537, -2.275],
  ["EDI", "Edinburgh", "GB", 55.95, -3.3725],
  ["BHX", "Birmingham", "GB", 52.4539, -1.748],
  ["GLA", "Glasgow", "GB", 55.8719, -4.4331],
  ["BRS", "Bristol", "GB", 51.3827, -2.7191],
  ["DUB", "Dublin", "IE", 53.4213, -6.2701],
  ["CDG", "Paris", "FR", 49.0097, 2.5479],
  ["ORY", "Paris", "FR", 48.7262, 2.3652],
  ["NCE", "Nice", "FR", 43.6584, 7.2159],
  ["LYS", "Lyon", "FR", 45.7256, 5.0811],
  ["AMS", "Amsterdam", "NL", 52.3105, 4.7683],
  ["FRA", "Frankfurt", "DE", 50.0379, 8.5622],
  ["MUC", "Munich", "DE", 48.3538, 11.7861],
  ["BER", "Berlin", "DE", 52.3667, 13.5033],
  ["DUS", "Düsseldorf", "DE", 51.2895, 6.7668],
  ["HAM", "Hamburg", "DE", 53.6304, 9.9882],
  ["MAD", "Madrid", "ES", 40.4983, -3.5676],
  ["BCN", "Barcelona", "ES", 41.2974, 2.0833],
  ["AGP", "Málaga", "ES", 36.6749, -4.4991],
  ["PMI", "Palma", "ES", 39.5517, 2.7388],
  ["ALC", "Alicante", "ES", 38.2822, -0.5582],
  ["TFS", "Tenerife", "ES", 28.0445, -16.5725],
  ["LIS", "Lisbon", "PT", 38.7742, -9.1342],
  ["OPO", "Porto", "PT", 41.2481, -8.6814],
  ["FAO", "Faro", "PT", 37.0144, -7.9659],
  ["FCO", "Rome", "IT", 41.8003, 12.2389],
  ["MXP", "Milan", "IT", 45.6306, 8.7281],
  ["VCE", "Venice", "IT", 45.5053, 12.3519],
  ["NAP", "Naples", "IT", 40.886, 14.2908],
  ["BRU", "Brussels", "BE", 50.9014, 4.4844],
  ["ZRH", "Zurich", "CH", 47.4647, 8.5492],
  ["GVA", "Geneva", "CH", 46.2381, 6.109],
  ["VIE", "Vienna", "AT", 48.1103, 16.5697],
  ["CPH", "Copenhagen", "DK", 55.618, 12.656],
  ["ARN", "Stockholm", "SE", 59.6519, 17.9186],
  ["OSL", "Oslo", "NO", 60.1976, 11.1004],
  ["HEL", "Helsinki", "FI", 60.3172, 24.9633],
  ["KEF", "Reykjavík", "IS", 63.985, -22.6056],
  ["WAW", "Warsaw", "PL", 52.1657, 20.9671],
  ["KRK", "Kraków", "PL", 50.0777, 19.7848],
  ["PRG", "Prague", "CZ", 50.1008, 14.26],
  ["BUD", "Budapest", "HU", 47.4369, 19.2556],
  ["ATH", "Athens", "GR", 37.9364, 23.9445],
  ["OTP", "Bucharest", "RO", 44.5711, 26.085],
  ["IST", "Istanbul", "TR", 41.2753, 28.7519],
  ["DXB", "Dubai", "AE", 25.2532, 55.3657],
  ["DOH", "Doha", "QA", 25.2731, 51.6081],
  ["CAI", "Cairo", "EG", 30.1219, 31.4056],
  ["LOS", "Lagos", "NG", 6.5774, 3.3212],
  ["ABV", "Abuja", "NG", 9.0068, 7.2632],
  ["ACC", "Accra", "GH", 5.6052, -0.1668],
  ["NBO", "Nairobi", "KE", -1.3192, 36.9278],
  ["JNB", "Johannesburg", "ZA", -26.1392, 28.246],
  ["CPT", "Cape Town", "ZA", -33.9715, 18.6021],
  ["ADD", "Addis Ababa", "ET", 8.9779, 38.7993],
  ["CMN", "Casablanca", "MA", 33.3675, -7.5898],
  ["JFK", "New York", "US", 40.6413, -73.7781],
  ["EWR", "Newark", "US", 40.6895, -74.1745],
  ["BOS", "Boston", "US", 42.3656, -71.0096],
  ["IAD", "Washington", "US", 38.9531, -77.4565],
  ["ATL", "Atlanta", "US", 33.6407, -84.4277],
  ["MIA", "Miami", "US", 25.7959, -80.287],
  ["ORD", "Chicago", "US", 41.9742, -87.9073],
  ["DFW", "Dallas", "US", 32.8998, -97.0403],
  ["DEN", "Denver", "US", 39.8561, -104.6737],
  ["LAX", "Los Angeles", "US", 33.9416, -118.4085],
  ["SFO", "San Francisco", "US", 37.6213, -122.379],
  ["SEA", "Seattle", "US", 47.4502, -122.3088],
  ["YYZ", "Toronto", "CA", 43.6777, -79.6248],
  ["YUL", "Montréal", "CA", 45.4706, -73.7408],
  ["YVR", "Vancouver", "CA", 49.1967, -123.1815],
  ["MEX", "Mexico City", "MX", 19.4361, -99.0719],
  ["GRU", "São Paulo", "BR", -23.4356, -46.4731],
  ["EZE", "Buenos Aires", "AR", -34.8222, -58.5358],
  ["MDQ", "Mar del Plata", "AR", -37.9342, -57.5733],
  ["BOG", "Bogotá", "CO", 4.7016, -74.1469],
  ["DEL", "Delhi", "IN", 28.5562, 77.1],
  ["BOM", "Mumbai", "IN", 19.0896, 72.8656],
  ["BLR", "Bengaluru", "IN", 13.1986, 77.7066],
  ["SIN", "Singapore", "SG", 1.3644, 103.9915],
  ["HKG", "Hong Kong", "HK", 22.308, 113.9185],
  ["NRT", "Tokyo", "JP", 35.772, 140.3929],
  ["HND", "Tokyo", "JP", 35.5494, 139.7798],
  ["ICN", "Seoul", "KR", 37.4602, 126.4407],
  ["PEK", "Beijing", "CN", 40.0799, 116.6031],
  ["BKK", "Bangkok", "TH", 13.69, 100.7501],
  ["SYD", "Sydney", "AU", -33.9399, 151.1753],
  ["MEL", "Melbourne", "AU", -37.669, 144.841],
];

export const AIRPORTS: Record<string, Airport> = Object.fromEntries(
  RAW.map(([iata, city, country, lat, lon]) => [iata, { iata, city, country, lat, lon }]),
);

export const EU_EEA_CH = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT",
  "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "CH",
]);

export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

export function findAirport(text: string | undefined): Airport | undefined {
  if (!text) return undefined;
  const t = text.trim();
  const code = t.toUpperCase();
  if (AIRPORTS[code]) return AIRPORTS[code];
  const lower = t.toLowerCase();
  return Object.values(AIRPORTS).find((a) => a.city.toLowerCase() === lower);
}
