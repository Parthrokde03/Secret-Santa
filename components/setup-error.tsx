export function SetupError({ problem }: { problem: string }) {
  return (
    <section className="setup" role="alert">
      <h1>One setup step left</h1>
      <p>
        <strong>{problem}</strong> The app needs it to encrypt employee links, so draws are switched
        off until it is there.
      </p>
      <ol>
        <li>
          Generate a secret: <code>openssl rand -hex 32</code>
        </li>
        <li>
          On your computer, add it to <code>.env.local</code> as{" "}
          <code>SANTA_SECRET=your-secret</code>. On Vercel, add it under Settings, Environment
          Variables.
        </li>
        <li>Restart the app, or redeploy on Vercel.</li>
      </ol>
    </section>
  );
}
