# MongoDB Atlas connect karke live karna

> ⚠️ Atlas connection string / password chat me kabhi mat bhejo.
> Wo sirf Render dashboard (ya apni local `server/.env`) me paste hota hai.

## 1) MongoDB Atlas par free cluster banao
1. https://www.mongodb.com/atlas par sign up / login karo.
2. **Create a deployment → M0 Free** cluster banao (region: Mumbai `ap-south-1` best rahega).
3. **Database Access → Add New Database User**: username + strong password banao, role `Read and write to any database`. Password note kar lo.
4. **Network Access → Add IP Address → Allow access from anywhere (`0.0.0.0/0`)**.
   Render ke IPs fixed nahi hote, isliye live hosting ke liye ye zaroori hai.
5. Cluster par **Connect → Drivers (Node.js)** → connection string copy karo. Wo aisa dikhega:
   `mongodb+srv://<db-user>:<db-password>@<cluster>.mongodb.net/?retryWrites=true&w=majority`
6. Usme `<db-password>` ki jagah apna DB password daalo aur `mongodb.net/` ke baad
   database ka naam `medonext` jodo:
   `mongodb+srv://<db-user>:<db-password>@<cluster>.mongodb.net/medonext?retryWrites=true&w=majority`
   (Password me `@ # / ?` jaise special characters hain to unhe URL-encode karo,
   ya simple alphanumeric password rakho.)

## 2) Website live karo (Render, free)
1. Project ko GitHub repo me push karo.
2. https://render.com par **New → Blueprint** → repo select karo.
   Repo ke root me `render.yaml` pehle se hai — build/start/health-check auto set ho jayega.
   (Manual Web Service bhi chalega: Build = `npm install --prefix server && npm install --prefix client && npm run build`, Start = `npm start`.)
3. Render **Environment** me ye variables daalo:
   - `MONGO_URI` = upar wali Atlas connection string
   - `JWT_SECRET` = koi lambi random string (Blueprint auto-generate karta hai)
   - `ADMIN_EMAIL` = apna admin email
   - `ADMIN_PASSWORD` = strong admin password (pehle boot par admin auto-create ho jayega)
4. **Deploy** karo. Pehle boot par server Atlas se connect hokar content cards,
   reviews aur admin user auto-seed kar dega.

## 3) Live verify karo
- `https://<your-app>.onrender.com/api/health`
  → `{"ok":true,"database":"mongodb-mongoose",...}` aana chahiye.
  Agar `"demo-memory"` aaye, to `MONGO_URI` galat hai ya Atlas Network Access me `0.0.0.0/0` nahi hai.
- Website kholo, Book-a-Demo form submit karo, phir `/#admin` par login karke
  Leads me wo entry dekho — yahi proof hai ki Atlas live hai.
- Render free plan par service kuch der idle rehne ke baad sleep ho jati hai;
  pehli request par 30–60 second lag sakte hain. Paid plan / apne server par ye nahi hoga.

## Local test (Atlas ke saath)
```bash
cp server/.env.example server/.env   # MONGO_URI me Atlas string daalo
npm run install:all
npm run seed          # admin + content Atlas me seed
npm run dev:server    # localhost:5000
npm run dev:client    # localhost:5173
```
