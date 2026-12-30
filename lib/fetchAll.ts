// Supabase tek istekte en fazla 1000 satır döndürür. Tablolar büyüdükçe
// (ör. 1000+ satış) liste eksik gelir ve toplamlar yanlış hesaplanır.
// Bu yardımcı, sorguyu 1000'lik sayfalar hâlinde sonuna kadar okur.
//
// Kullanım:
//   const { data, error } = await fetchAll(() =>
//     supabase.from("sales").select("...").order("created_at", { ascending: false }).order("id")
//   );
// Sayfalar arası kayma olmasın diye sorgu benzersiz bir sıralamayla bitmeli (ör. .order("id")).

const PAGE_SIZE = 1000;

type PageResult<T> = { data: T[] | null; error: { message: string } | null };
type RangeableQuery<T> = { range: (from: number, to: number) => PromiseLike<PageResult<T>> };

export async function fetchAll<T>(
  buildQuery: () => RangeableQuery<T>
): Promise<{ data: T[]; error: { message: string } | null }> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await buildQuery().range(from, from + PAGE_SIZE - 1);
    if (error) return { data: rows, error };
    const page = data || [];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return { data: rows, error: null };
  }
}
