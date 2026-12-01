# Christmas Trivia (Next.js + Neon Postgres)

Players enter a name, answer 15 multiple-choice questions, and their result is saved to a database.
Each player sees their own result page. The administrator logs in at `/admin` to see the top players
ranked by correct answers (ties broken by fastest total time).

- Scoring happens on the server. The browser never receives the correct answers until a player has submitted.
- One submission per name (case-insensitive).
- Edit the questions in `lib/questions.js`.

## 1. Put the code in a private GitHub repository

```bash
cd christmas-trivia
git init
git add .
git commit -m "Christmas trivia app"
git branch -M main
# Create an empty PRIVATE repo on github.com first, then:
git remote add origin https://github.com/<your-username>/christmas-trivia.git
git push -u origin main
```

## 2. Create the database (Neon, free)

1. In Vercel, open your project, then **Storage** (or the **Marketplace**) and add **Neon** (Postgres).
2. Connect it to the project. Vercel adds a `DATABASE_URL` environment variable automatically.
   (Or create a database at neon.tech and copy its connection string.)
3. The `submissions` table is created automatically the first time the app uses it.
   `schema.sql` is included if you prefer to create it yourself in the Neon SQL editor.

## 3. Deploy on Vercel

1. Go to vercel.com, then **Add New > Project**, and import the private GitHub repository.
   (Vercel asks you to grant its GitHub app access to that repository.)
2. Under **Environment Variables**, add:
   - `DATABASE_URL`: from Neon (skip if the Neon integration already added it)
   - `ADMIN_PASSWORD`: a long private password for `/admin`
   - `SHOW_ANSWERS`: optional, set to `false` to hide correct answers on result pages
3. Click **Deploy**. Every push to `main` redeploys automatically.

If players are asked to log in to Vercel, open **Settings > Deployment Protection** and make sure
**Production** is public (Vercel Authentication should not apply to your production domain).

## 4. Run locally (optional)

```bash
npm install
cp .env.example .env.local     # then fill in DATABASE_URL and ADMIN_PASSWORD
npm run dev
```

Open http://localhost:3000 for the game and http://localhost:3000/admin for the admin page.

## Pages

| Path | Who | What |
| --- | --- | --- |
| `/` | Players | Enter name and answer the questions |
| `/result/<id>` | The player | Their score, time and answer review |
| `/admin` | Administrator | Top-3 podium, full ranking, CSV export, remove entries, reset |
