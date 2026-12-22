import Link from "next/link";

export default function NotFound() {
  return (
    <main className="notice-page">
      <section className="setup">
        <h1>Nothing under this tree</h1>
        <p>This page doesn’t exist. If you followed a Secret Santa link, ask HR to send it again.</p>
        <p>
          <Link href="/">Go to the draw page</Link>
        </p>
      </section>
    </main>
  );
}
