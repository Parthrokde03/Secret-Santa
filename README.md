# Secret Santa

A gift exchange app for your company. HR enters everyone's names, the server matches them, and each person gets one private link that reveals who they are gifting.

There is no database and no login. Each link carries its own encrypted assignment, so the app only needs one setting: `SANTA_SECRET`.

> **Warning: do not change `SANTA_SECRET` after sharing links.**
> The links are encrypted with it. If you change or lose it, every link you have shared stops working and you will have to run a new draw.

## Run it locally

You need Node.js 22 or newer.

1. Install the packages:

   ```bash
   npm install
   ```

2. Generate a secret:

   ```bash
   openssl rand -hex 32
   ```

   On Windows, run this in Git Bash. Without OpenSSL, use:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Copy `.env.example` to `.env.local` and paste the secret in:

   ```
   SANTA_SECRET=your-generated-secret
   ```

4. Start the app and open http://localhost:3000:

   ```bash
   npm run dev
   ```

The secret must be at least 32 characters. If it is missing or too short, the app shows a setup error and refuses to create draws.

## Run the checks

```bash
npm test            # matching, encryption, validation and API tests
npm run typecheck
npm run build
```

## Push to GitHub

Create an empty repository on GitHub, then:

```bash
git init
git add .
git commit -m "Secret Santa app"
git branch -M main
git remote add origin https://github.com/YOUR-ORG/YOUR-REPO.git
git push -u origin main
```

`.gitignore` keeps `.env.local` out of the repository. Never commit your secret.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository. Vercel detects Next.js, so leave the build settings alone.
2. Before deploying, open **Environment Variables** and add `SANTA_SECRET` for **Production**. Generate a new value rather than reusing your local one, and keep a copy in your company's password manager.
3. Click **Deploy**.
4. Open the **production domain** (such as `your-project.vercel.app`) and create the draw there.

Links use the address HR has open when creating the draw. Don't create the real draw on localhost or on a preview URL: preview deployments usually ask visitors to sign in to Vercel.

If you add or change the variable after deploying, redeploy for it to take effect.

## Good to know

- **Anyone with a link can open it**, including HR. Please don't open employees' links.
- **Links are saved only in the browser that created them.** Use **Download CSV** to keep a copy.
- **A new draw does not cancel old links.** They keep working and show the old matches, so everyone must use the new ones.
- **There is no login**, so anyone who finds the home page can create a draw of their own. They cannot see or change yours.

## How it works

- **Matching** (`lib/matching.ts`): a Fisher-Yates shuffle using `crypto.randomInt` puts everyone in one circle, and each person gives to the next. Everyone gives once, receives once and never gets themselves.
- **Links** (`lib/token.ts`): each token is AES-256-GCM encrypted with a key derived from `SANTA_SECRET` and a new random IV. All tokens in a draw have the same length, so a link's length reveals nothing.
- **Reveal** (`app/api/reveal`): the receiver's name is sent only when the button is pressed. It is never in the page's HTML.
