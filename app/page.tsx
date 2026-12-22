import { connection } from "next/server";
import { DrawApp } from "@/components/draw-app";
import { SetupError } from "@/components/setup-error";
import { getSetupProblem } from "@/lib/token";

export default async function HomePage() {
  // Check the secret on each request, not once at build time.
  await connection();
  const problem = getSetupProblem();
  if (problem) {
    return (
      <main className="notice-page">
        <SetupError problem={problem} />
      </main>
    );
  }
  return <DrawApp />;
}
