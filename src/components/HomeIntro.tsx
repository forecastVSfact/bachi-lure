import Link from "next/link";

/** トップ上部の紹介文。サイトの説明と、はじめて来た人向けのコラムへの入口 */
export function HomeIntro({ className }: { className?: string }) {
  return (
    <section
      className={`rounded border border-[var(--border)] bg-black/10 px-4 py-4 md:px-6 md:py-5${className ? ` ${className}` : ""}`}
    >
      <h2 className="serif-title mb-2 text-base font-bold text-[var(--moon)]">バチ抜けルアー地獄とは</h2>
      <p className="text-[13px] leading-[1.9] text-[var(--paper)]">
        <strong className="font-medium text-[var(--moon)]">東京湾のバチ抜け</strong>
        に効くルアーを、管理人が実釣目線で厳選したデータベースです。
      </p>
      <div className="mt-3 space-y-2 border-t border-[var(--border)] pt-3 text-[12px]">
        <Link
          href="/columns/about"
          className="block text-[var(--teal)] underline-offset-2 hover:underline"
        >
          コラム「バチ抜けルアー地獄へようこそ」→
        </Link>
        <Link
          href="/columns/river-range-onuman"
          className="block text-[var(--teal)] underline-offset-2 hover:underline"
        >
          川バチ初心者へのオススメルアー5選 →
        </Link>
      </div>
    </section>
  );
}
