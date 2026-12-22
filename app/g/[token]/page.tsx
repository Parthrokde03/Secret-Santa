import type { Metadata } from "next";
import { InvalidLink } from "@/components/invalid-link";
import { Reveal } from "@/components/reveal";
import { getSetupProblem, readToken } from "@/lib/token";

export const metadata: Metadata = {
  title: "Your Secret Santa gift",
  description: "Open your gift to see who you are giving to.",
  robots: { index: false, follow: false, noarchive: true },
};

export default async function GiftPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (getSetupProblem()) return <InvalidLink reason="setup" />;

  const assignment = readToken(token);
  if (!assignment) return <InvalidLink reason="invalid" />;

  // Only the giver's own details go to the browser. The receiver stays on the
  // server until the button is pressed.
  return <Reveal token={token} giver={assignment.giver} eventName={assignment.eventName} />;
}
