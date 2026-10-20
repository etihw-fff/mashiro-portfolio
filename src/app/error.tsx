"use client";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ reset }: ErrorProps) {
  return (
    <main>
      <h1>エラーが発生しました。</h1>
      <button type="button" onClick={reset}>
        再試行
      </button>
    </main>
  );
}
