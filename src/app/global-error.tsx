"use client";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="ja">
      <body>
        <main>
          <h1>エラーが発生しました。</h1>
          <button type="button" onClick={reset}>
            再試行
          </button>
        </main>
      </body>
    </html>
  );
}
