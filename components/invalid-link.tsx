import { Bow, Ribbon, Tag } from "./gift";

export function InvalidLink({ reason }: { reason: "invalid" | "setup" }) {
  return (
    <main className="gift-page">
      <div className="parcel" aria-hidden="true">
        <div className="wrap">
          <Ribbon />
        </div>
        <Bow />
        <Tag>
          <p className="tag-name">Hmm…</p>
        </Tag>
      </div>
      <div className="gift-message">
        {reason === "invalid" ? (
          <>
            <h1>This gift won’t open</h1>
            <p>
              The link looks incomplete or damaged. Try opening it again straight from your message.
              If that doesn’t work, ask HR to resend it.
            </p>
          </>
        ) : (
          <>
            <h1>Gifts aren’t ready yet</h1>
            <p>
              The app is missing a setting on the server. Please tell HR that{" "}
              <code>SANTA_SECRET</code> needs to be checked.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
