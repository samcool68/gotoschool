// Approximate coordinates for Hyderabad localities used by branch_location.
// Used to compute straight-line distance from the parent's current location.
export const LOCALITY_COORDS: Record<string, { lat: number; lng: number }> = {
  "Abids": { lat: 17.3891, lng: 78.4744 },
  "Alwal": { lat: 17.5024, lng: 78.5089 },
  "Attapur": { lat: 17.3625, lng: 78.4235 },
  "Bachupally": { lat: 17.5462, lng: 78.3852 },
  "Bandlaguda Jagir": { lat: 17.3506, lng: 78.3712 },
  "Banjara Hills": { lat: 17.4126, lng: 78.4392 },
  "Begumpet": { lat: 17.4432, lng: 78.4673 },
  "Bowenpally": { lat: 17.4770, lng: 78.4820 },
  "Chanda Nagar": { lat: 17.4956, lng: 78.3268 },
  "Gachibowli": { lat: 17.4401, lng: 78.3489 },
  "Gandipet": { lat: 17.3866, lng: 78.3222 },
  "Ghatkesar": { lat: 17.4498, lng: 78.6866 },
  "Habsiguda": { lat: 17.4013, lng: 78.5449 },
  "Hafeezpet": { lat: 17.4808, lng: 78.3542 },
  "Himayatnagar": { lat: 17.4009, lng: 78.4830 },
  "Jeedimetla": { lat: 17.5104, lng: 78.4483 },
  "Jubilee Hills": { lat: 17.4310, lng: 78.4074 },
  "Khairatabad": { lat: 17.4126, lng: 78.4620 },
  "Kizrapray": { lat: 17.3300, lng: 78.5200 },
  "Kokapet": { lat: 17.4055, lng: 78.3315 },
  "Kompally": { lat: 17.5401, lng: 78.4870 },
  "Kondapur": { lat: 17.4615, lng: 78.3644 },
  "Kukatpally": { lat: 17.4948, lng: 78.3996 },
  "LB Nagar": { lat: 17.3457, lng: 78.5522 },
  "Madhapur": { lat: 17.4485, lng: 78.3908 },
  "Maheshwaram": { lat: 17.1873, lng: 78.4483 },
  "Malkajgiri": { lat: 17.4485, lng: 78.5300 },
  "Manikonda": { lat: 17.4028, lng: 78.3826 },
  "Medchal": { lat: 17.6295, lng: 78.4818 },
  "Mehdipatnam": { lat: 17.3953, lng: 78.4353 },
  "Miyapur": { lat: 17.4966, lng: 78.3573 },
  "Nacharam": { lat: 17.4249, lng: 78.5628 },
  "Nadergul": { lat: 17.2871, lng: 78.5285 },
  "Nagole": { lat: 17.3705, lng: 78.5591 },
  "Nanakramguda": { lat: 17.4211, lng: 78.3446 },
  "Nizampet": { lat: 17.5100, lng: 78.3900 },
  "Pocharam": { lat: 17.4322, lng: 78.6386 },
  "Puppalaguda": { lat: 17.4066, lng: 78.3616 },
  "Rajendra Nagar": { lat: 17.3204, lng: 78.4030 },
  "Sainikpuri": { lat: 17.4930, lng: 78.5510 },
  "Saroornagar": { lat: 17.3520, lng: 78.5290 },
  "Secunderabad": { lat: 17.4399, lng: 78.4983 },
  "Serilingampally": { lat: 17.4933, lng: 78.3216 },
  "Shamshabad": { lat: 17.2543, lng: 78.4033 },
  "Shankarpally": { lat: 17.4194, lng: 78.1600 },
  "Tarnaka": { lat: 17.4270, lng: 78.5290 },
  "Tellapur": { lat: 17.4820, lng: 78.2870 },
  "Tolichowki": { lat: 17.3960, lng: 78.4090 },
  "Uppal": { lat: 17.4056, lng: 78.5591 },
  "Vanasthalipuram": { lat: 17.3300, lng: 78.5700 },
};

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
