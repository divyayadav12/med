# Deploy MedoNext HMS on Hostinger

One Node.js Web App serves everything: Express API + the built React frontend
(`client/dist`) + admin CMS at `/#admin`. Data lives in MongoDB Atlas.

## Requirements

- Hostinger plan with Node.js Web Apps (Business Web Hosting or higher / Cloud).
- This repo on GitHub (`divyayadav12/med`).
- MongoDB Atlas cluster with Network Access `0.0.0.0/0` allowed.

## Steps (hPanel)

1. hPanel → **Websites** → **Add Website** → **Push your code, we host it**
   (Node.js Web App).
2. Choose your domain, or continue with the temporary domain.
3. **Import your Git repository** → **Connect with GitHub** → authorize →
   select the `med` repository, branch `main`.
4. Review **Build settings** and set:
   - Framework preset: **Other** (or Express if detected)
   - Node.js version: **22**
   - Build command: `npm run build`
     (installs server + client dependencies and builds the React frontend)
   - Start command / entry file: `npm start` (entry: `server/src/index.js`)
   - Output directory: leave default for a server app
5. Add **Environment variables** before deploying (names are pre-filled from
   `.env.example`):
   - `NODE_ENV` = `production`
   - `MONGO_URI` = your Atlas connection string with the real DB password and
     `/medonext` database name, e.g.
     `mongodb+srv://<db_user>:<db_password>@<cluster>.mongodb.net/medonext?retryWrites=true&w=majority`
   - `JWT_SECRET` = a long random secret
   - `ADMIN_NAME` = `MedoNext Admin`
   - `ADMIN_EMAIL` = your admin login email
   - `ADMIN_PASSWORD` = a strong password (this becomes the admin login)
6. Click **Deploy** and watch the build logs.
7. Open your site, then verify:
   - `https://your-domain/api/health` → `"database":"mongodb-mongoose"`
   - `https://your-domain/#admin` → log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`
   - Submit the Book-a-Demo form and confirm the lead appears in the admin panel.

## Notes

- Every push to `main` redeploys automatically.
- Hostinger's **Connect a database → MongoDB Atlas** wizard sets `MONGODB_URI`;
  the server accepts either `MONGO_URI` or `MONGODB_URI`.
- Never commit real secrets to GitHub; they belong only in hPanel env vars.
- If `/api/health` says `demo-memory`, the `MONGO_URI` value or Atlas Network
  Access (`0.0.0.0/0`) needs fixing, then redeploy/restart the app.
