export type KasaEntry = {
  id: string;
  amount: number;
  type: "opening_balance" | "manual_in" | "manual_out";
  created_at: string;
};

type KasaSale = { total?: number | null; payment_status?: string | null; created_at?: string | null };
type KasaExpense = { amount: number; created_at: string };

// Kasa = son açılış bakiyesi + o tarihten beri ödenen satışlar − giderler + manuel giriş − manuel çıkış
// kasaEntries en yeniden eskiye sıralı olmalı
export function computeKasaBalance(
  kasaEntries: KasaEntry[],
  sales: KasaSale[],
  expenses: KasaExpense[]
): number | null {
  const latestOpening = kasaEntries.find((e) => e.type === "opening_balance");
  if (!latestOpening) return null;

  const cutoff = latestOpening.created_at;
  const salesIncome = sales
    .filter((s) => s.payment_status === "Ödendi / Paid" && s.created_at && s.created_at >= cutoff)
    .reduce((sum, s) => sum + Number(s.total || 0), 0);
  const expensesTotal = expenses
    .filter((e) => e.created_at >= cutoff)
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const manualIn = kasaEntries
    .filter((e) => e.type === "manual_in" && e.created_at >= cutoff)
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const manualOut = kasaEntries
    .filter((e) => e.type === "manual_out" && e.created_at >= cutoff)
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  return Number(latestOpening.amount) + salesIncome - expensesTotal + manualIn - manualOut;
}
