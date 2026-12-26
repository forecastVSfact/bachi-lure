import Link from "next/link";

const LINKS = [
  { href: "/columns/bachi-judge", title: "バチ抜け発生条件の見極め方" },
  { href: "/columns/entry-timing", title: "バチ抜けは何時に現場に入るか" },
  { href: "/columns/river-range-onuman", title: "川バチ初心者へのオススメルアー5選" }
];

/** カレンダーの下に置く、コラムへの案内 */
export function CalendarColumns() {
  return (
    <section aria-labelledby="calendar-columns-heading">
      <h2 id="calendar-columns-heading" className="serif-title mb-3 text-base font-bold text-[var(--amber)]">
        抜ける日は、潮回りだけでは決まらない
      </h2>
      <ul className="space-y-2">
        {LINKS.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="block rounded border border-[var(--border)] bg-[var(--water-mid)]/40 px-3 py-2 text-[13px] text-[var(--paper)] hover:border-[var(--teal)] hover:text-[var(--teal)]"
            >
              {link.title} →
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
