import Link from "next/link";
import { createMetadata } from "@/lib/seo";

// 連絡先メール(専用Gmail)。変えるときはここだけ直す
const CONTACT_EMAIL = "bachi.lure.info@gmail.com";

export const metadata = createMetadata({
  title: "運営者情報・お問い合わせ｜バチ抜けルアー地獄",
  description: "バチ抜けルアー地獄の運営者情報、お問い合わせ先、アフィリエイト（Amazonアソシエイト・楽天アフィリエイト）についてのご案内です。",
  path: "/contact"
});

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 text-sm leading-7">
      <h1 className="mb-6 text-xl font-bold">運営者情報・お問い合わせ</h1>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-bold text-[var(--teal)]">運営者について</h2>
        <p>
          「バチ抜けルアー地獄」は、東京湾のバチ抜けシーバスを28年釣り続けている管理人が、実釣で使ったルアーの感想や、バチ抜けの考え方をまとめている個人サイトです。
        </p>
        <p className="mt-2">
          管理人コメントは、管理人が自分で使った印象にもとづいています。
        </p>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-bold text-[var(--teal)]">お問い合わせ</h2>
        <p>
          ご意見、記載内容の誤りのご指摘、ルアーの掲載に関するご連絡は、下のメールアドレスへお送りください。
        </p>
        <p className="mt-2 break-all font-bold">{CONTACT_EMAIL}</p>
        <p className="mt-2 text-xs text-[var(--muted)]">
          個人で運営しているため、返信までお時間をいただくことがあります。釣り場の個別の状況や、ルアーの選び方の相談には、お答えできない場合があります。
        </p>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-bold text-[var(--teal)]">広告・アフィリエイトについて</h2>
        <p>
          当サイトは、Amazonアソシエイト・プログラムおよび楽天アフィリエイトに参加しています。ルアーの購入リンクを通じて商品が購入された場合、当サイトに紹介料が入ることがあります。紹介料の有無で、ルアーの評価やコメントを変えることはありません。
        </p>
        <p className="mt-2 text-xs text-[var(--muted)]">
          Amazon のアソシエイトとして、バチ抜けルアー地獄は適格販売により収入を得ています。
        </p>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-bold text-[var(--teal)]">アクセス解析について</h2>
        <p>
          当サイトは、利用状況を把握するために Google アナリティクス（GA4）を使っています。Cookie を使って、個人を特定しない形でアクセス情報を集めています。ブラウザの設定で Cookie を無効にすると、収集を拒否できます。
        </p>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-bold text-[var(--teal)]">免責事項</h2>
        <p>
          掲載している情報は、できるだけ正確を心がけていますが、内容を保証するものではありません。カレンダーの潮回りや満潮の時刻は目安です。釣行の際は、最新の潮見表、天候、現地のルールをご確認のうえ、安全を最優先にしてください。当サイトの情報による損害について、責任を負いかねます。
        </p>
      </section>

      <Link href="/" className="text-[var(--teal)]">トップへ戻る →</Link>
    </main>
  );
}
