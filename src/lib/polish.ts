export const FINISHES = ["Regular polish", "Gel", "SNS Dipping powder"] as const;

export type Finish = (typeof FINISHES)[number];

export type PolishPick = {
  id: string;
  brand: "Products USA" | "LeChat";
  code: string;
  src: string;
  finish: Finish;
};

export function polishLine(pick: Pick<PolishPick, "brand" | "code" | "finish">) {
  return `Polish colors: ${pick.brand}, ${pick.code}, ${pick.finish}`;
}
