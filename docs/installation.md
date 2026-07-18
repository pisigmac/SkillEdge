# Skill Arbitrage Radar - API Key & Installation Guide

To run the Skill Arbitrage Radar application locally, you will need to set up a few environment variables (`.env`). These variables securely connect your local application to a database and GitHub's OAuth system for user authentication.

## Environment File Setup

Create a file named `.env` in the root of the project directory. It should look like this:

```env
# Application Secret (Used for securely signing cookies and sessions)
APP_SECRET="super_secret_random_string_here"

# Database Connection
DATABASE_URL="mysql://username:password@localhost:3306/skill_arbitrage"

# GitHub OAuth App Credentials
GITHUB_CLIENT_ID="your_github_client_id"
GITHUB_CLIENT_SECRET="your_github_client_secret"
VITE_GITHUB_CLIENT_ID="your_github_client_id" # Must match GITHUB_CLIENT_ID
```

Below are step-by-step instructions on how to acquire each of these keys.

---

## 1. `APP_SECRET`
This is a cryptographic secret used to sign session tokens.
**How to get it:**
You can just generate a long, random string of characters. You can use your terminal to generate a secure one quickly:
```bash
openssl rand -base64 32
```
Copy the output and paste it as your `APP_SECRET`.

---

## 2. `DATABASE_URL`
This application uses a MySQL database with Drizzle ORM.
**How to get it:**
1. Install [MySQL](https://dev.mysql.com/downloads/installer/) on your system, or use a cloud provider like [PlanetScale](https://planetscale.com/) or [Aiven](https://aiven.io/mysql).
2. Create a new database named `skill_arbitrage`.
3. Format your connection string as follows:
   `mysql://<username>:<password>@<host>:<port>/<database_name>`
   *Example: `mysql://root:password123@localhost:3306/skill_arbitrage`*

---

## 3. GitHub OAuth Credentials (`GITHUB_CLIENT_ID` & `GITHUB_CLIENT_SECRET`)
To allow users to log in securely, we use GitHub OAuth.

**How to get it:**
1. Go to your GitHub account settings.
2. Navigate to **Developer settings** (at the very bottom of the left sidebar).
3. Click on **OAuth Apps** -> **New OAuth App**.
4. Fill out the form:
   - **Application name:** `Skill Arbitrage Radar (Local)`
   - **Homepage URL:** `http://localhost:5173` *(This is Vite's default port)*
   - **Authorization callback URL:** `http://localhost:5173/api/oauth/callback`
5. Click **Register application**.
6. On the next screen, you will see your **Client ID**. Copy this and paste it into both `GITHUB_CLIENT_ID` and `VITE_GITHUB_CLIENT_ID` in your `.env` file.
7. Click the **Generate a new client secret** button.
8. Copy the generated secret and paste it into `GITHUB_CLIENT_SECRET`. *(Note: GitHub will only show this secret once, so copy it immediately).*

---

## Final Steps

Once your `.env` file is fully populated with all the keys above, you can run the application!

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Push the database schema:**
   *(Ensure your database server is running first)*
   ```bash
   npx drizzle-kit push
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Start the backend server:**
   *(In a separate terminal)*
   ```bash
   npm run dev:server
   ```

Your app will now be fully operational at `http://localhost:5173`!
