// Curated Unsplash photo IDs by category. We deterministically pick 4-5 per
// school so every profile has a consistent, contextual gallery without a DB
// migration. Query params ensure realistic, high-quality renders.

const build = (id: string) =>
  `https://images.unsplash.com/${id}?w=1600&auto=format&fit=crop&q=80`;

const POOLS = {
  classroom: [
    "photo-1580582932707-520aed937b7b",
    "photo-1503676260728-1c00da094a0b",
    "photo-1509062522246-3755977927d7",
    "photo-1497633762265-9d179a990aa6",
    "photo-1427504494785-3a9ca7044f45",
  ],
  campus: [
    "photo-1541339907198-e08756dedf3f",
    "photo-1562774053-701939374585",
    "photo-1523050854058-8df90110c9f1",
    "photo-1568792923760-d70635a89fdc",
    "photo-1607237138185-eedd9c632b0b",
  ],
  sports: [
    "photo-1517649763962-0c623066013b",
    "photo-1461896836934-ffe607ba8211",
    "photo-1526676037777-05a232554f77",
    "photo-1546519638-68e109498ffc",
  ],
  science: [
    "photo-1532094349884-543bc11b234d",
    "photo-1554475901-4538ddfbccc2",
    "photo-1581093588401-fbb62a02f120",
    "photo-1567427017947-545c5f8d16ad",
  ],
  library: [
    "photo-1521587760476-6c12a4b040da",
    "photo-1507842217343-583bb7270b66",
    "photo-1512820790803-83ca734da794",
  ],
  arts: [
    "photo-1513364776144-60967b0f800f",
    "photo-1499415479124-43c32433a620",
    "photo-1526315251755-3f0dfe4c8ba9",
  ],
} as const;

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(arr: readonly T[], seed: number, i: number): T {
  return arr[(seed + i * 2654435761) % arr.length];
}

export function getSchoolImages(key: string): string[] {
  const seed = hash(key || "school");
  const order = ["campus", "classroom", "science", "sports", "library", "arts"] as const;
  // Rotate order by seed so different schools lead with different vibes.
  const rotated = [...order.slice(seed % order.length), ...order.slice(0, seed % order.length)];
  const count = 4 + (seed % 2); // 4 or 5
  const ids: string[] = [];
  for (let i = 0; i < count; i++) {
    const cat = rotated[i % rotated.length];
    ids.push(pick(POOLS[cat], seed, i));
  }
  return ids.map(build);
}

export const FALLBACK_GRADIENT =
  "linear-gradient(135deg, hsl(220 70% 45%) 0%, hsl(260 65% 55%) 50%, hsl(200 80% 50%) 100%)";