import Link from "next/link";
import { getColumnsForLure } from "@/lib/lure-columns";

/** ルアーのページの下に出す、コラムへのリンク(そのルアーが出てくるコラム) */
export function LureColumns({ lureName }: { lureName: string }) {
  const { matched, columns } = getColumnsForLure(lureName);
  if (columns.length === 0) return null;

  return (
    <section aria-labelledby="lure-columns-heading">
      <h2 id="lure-columns-heading" className="section-title mb-3">
        {matched ? `${lureName}が出てくるコラム` : "あわせて読みたいコラム"}
      </h2>
      <ul className="space-y-2">
        {columns.map((column) => (
          <li key={column.id}>
            <Link
              href={`/columns/${column.id}`}
              className="lure-card relative block px-4 py-3 hover:translate-y-[-2px]"
            >
              <span className="lure-card-accent" />
              <p className="text-[11px] text-[var(--muted)]">
                {column.published_at?.slice(0, 10)}　{column.category}
              </p>
              <p className="serif-title mt-1 text-sm">{column.title}</p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[13px]">
        <Link href="/columns" className="text-[var(--teal)] underline-offset-2 hover:underline">
          コラム一覧へ →
        </Link>
      </p>
    </section>
  );
}
