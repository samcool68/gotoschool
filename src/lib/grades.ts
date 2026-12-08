export const GRADE_LADDER = [
  "Nursery",
  "Pre-Primary",
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
];

export function parseGrades(offered: string): string[] {
  const parts = offered.split(/\s+to\s+/i).map((p) => p.trim());
  if (parts.length !== 2) return GRADE_LADDER.slice(2);
  const start = GRADE_LADDER.indexOf(parts[0]);
  const end = GRADE_LADDER.indexOf(parts[1]);
  if (start === -1 || end === -1 || end < start) return GRADE_LADDER.slice(2);
  return GRADE_LADDER.slice(start, end + 1);
}

// Linearly scale a base fee by grade level so higher grades cost more.
// Nursery = 1.0x, each step on the ladder adds 8%, Class 12 ≈ 2.04x.
const GRADE_STEP = 0.08;
export function gradeMultiplier(grade: string): number {
  const idx = GRADE_LADDER.indexOf(grade);
  if (idx === -1) return 1;
  return 1 + idx * GRADE_STEP;
}
export function scaleFee(baseFee: number, grade: string): number {
  return Math.round(Number(baseFee) * gradeMultiplier(grade));
}

// Fixed platform fees, in INR.
// Visiting cost: locks a campus visit slot, non-refundable.
// Admission block cost: holds the seat once allotted, fully refundable
// against tuition or on withdrawal before the cut-off.
export const VISITING_FEE = 500;
export const ADMISSION_BLOCK_FEE = 5000;

// Academic tuition installment plans. Tuition can be paid in full
// or split equally across 3 / 6 / 9 months (zero-cost EMI).
export const TUITION_PLANS = [
  { id: "one_time", label: "Pay in full", months: 1 },
  { id: "3m", label: "3 months", months: 3 },
  { id: "6m", label: "6 months", months: 6 },
  { id: "9m", label: "9 months", months: 9 },
] as const;
export type TuitionPlanId = (typeof TUITION_PLANS)[number]["id"];

export function planMonths(id: TuitionPlanId): number {
  return TUITION_PLANS.find((p) => p.id === id)?.months ?? 1;
}