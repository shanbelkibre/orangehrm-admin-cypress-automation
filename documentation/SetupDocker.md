# Team Guide: Run OrangeHRM in Docker from Scratch

Project: OrangeHRM Administrative Module Automation (Cypress)
Application version under test: OrangeHRM OS 5.9.1

## The idea

The group leader puts the Docker setup into the GitHub repository once. After that, every member clones the repo and runs a few commands. **Each member runs their own local OrangeHRM**, so nobody's tests interfere with anyone else's.

If members use different OrangeHRM versions, a test can pass for one person and fail for another. That is why the image version is pinned in the compose file.

---

## Part A: Group leader (one time only)

### A1. Put the Docker files inside the repo

In your Ubuntu (WSL) terminal:

```
cd ~/Document/orangehrm-admin-cypress-automation
git pull origin Development
mkdir -p docker
mv docker-compose.yml docker/ 2>/dev/null
nano docker/docker-compose.yml
```

Replace the whole content with the following, then save (`Ctrl + O`, `Enter`, `Ctrl + X`):

```yaml
services:
  db:
    image: mysql:8.0
    container_name: orangehrm-db
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql

  orangehrm:
    image: orangehrm/orangehrm:5.9.1
    container_name: orangehrm
    restart: unless-stopped
    ports:
      - "${OHRM_PORT:-8080}:80"
    environment:
      ORANGEHRM_DATABASE_HOST: db
      ORANGEHRM_DATABASE_USER: ${MYSQL_USER}
      ORANGEHRM_DATABASE_PASSWORD: ${MYSQL_PASSWORD}
      ORANGEHRM_DATABASE_NAME: ${MYSQL_DATABASE}
    depends_on:
      - db

volumes:
  mysql_data:
```

This file reads passwords from a separate `.env` file instead of writing them in the compose file. The assignment says credentials must stay out of source code.

### A2. Check that the pinned version exists

```
docker pull orangehrm/orangehrm:5.9.1
```

The installer on the leader's machine showed 5.9.1, so this tag should exist, but it has not been confirmed. If Docker says `not found`, change `5.9.1` to `latest` in the compose file, and ask every member to note the version shown on their installer screen.

### A3. Create the example settings file (this one is committed)

```
nano docker/.env.example
```

Paste the following, then save:

```
MYSQL_ROOT_PASSWORD=ChangeMe_Root1
MYSQL_DATABASE=orangehrm
MYSQL_USER=orangehrm
MYSQL_PASSWORD=ChangeMe_Ohrm1
OHRM_PORT=8080
```

### A4. Make sure the real `.env` is never uploaded

```
grep -n "^.env" .gitignore
```

If nothing prints, add it:

```
echo ".env" >> .gitignore
```

Also make sure Windows metadata files are ignored:

```
echo "*:Zone.Identifier" >> .gitignore
```

### A5. Commit and push

```
git add docker .gitignore
git commit -m "Add Docker setup for local OrangeHRM"
git push origin Development
```

Run `git status` afterwards. If a file named `docker-compose.yml:Zone.Identifier` exists, delete it with:

```
rm "docker-compose.yml:Zone.Identifier"
```

---

## Part B: Every member (including the leader)

### Before you start

You need:

- Docker Desktop installed and running (green **Engine running** status).
- Git installed and configured with your own name and email.
- Your own SSH key added to GitHub, and the collaborator invitation accepted.
- Node.js 22 installed inside Ubuntu with nvm (not the Windows Node).

### B1. Let Ubuntu use Docker

Check from your Ubuntu terminal:

```
docker --version
```

If it says `command not found`, open **Docker Desktop, Settings, Resources, WSL integration**, switch on **Ubuntu**, click **Apply & restart**, then test again. Menu names can differ slightly between Docker Desktop versions.

### B2. Clone or update the repository

First time:

```
cd ~/Document
git clone git@github.com:shanbelkibre/orangehrm-admin-cypress-automation.git
cd orangehrm-admin-cypress-automation
git checkout Development
```

Already cloned:

```
cd ~/Document/orangehrm-admin-cypress-automation
git pull origin Development
```

### B3. Create your own settings file

```
cd docker
cp .env.example .env
```

You can keep the default values. They are for local testing only. Never commit `.env`.

### B4. Download and start

```
docker compose pull
docker compose up -d
docker ps
```

Both `orangehrm` and `orangehrm-db` should show **Up**. Wait 1 to 2 minutes for the database to be ready.

### B5. Run the web installer once

Open `http://localhost:8080` and choose **Fresh Installation**. Use these values:

| Field | Value |
|---|---|
| Database | **Existing Empty Database** |
| Host | `db` |
| Port | `3306` |
| Database name | `orangehrm` |
| Username | `orangehrm` |
| Password | the `MYSQL_PASSWORD` in your `.env` (default `ChangeMe_Ohrm1`) |
| Language | **English (United States)** |
| Application URL | leave empty |

On the admin screen, **everyone uses the same admin username and password.** Agree on them as a group now. The tests will read them from `cypress.env.json`, which stays out of Git.

Do not press **Back** or refresh during the Installation step. If you do, the next attempt will report "Provided Database Not Empty". The fix is in the troubleshooting table below.

### B6. Verify

Log in at `http://localhost:8080/web/index.php/auth/login` and confirm you see the dashboard with the **Admin** menu on the left. Then check that Ubuntu can reach it:

```
curl -I http://localhost:8080
```

A `200`, `301` or `302` line means Cypress will be able to reach it too.

---

## Part C: Daily commands

Run these inside the repository's `docker` folder.

| What you want | Command |
|---|---|
| Start OrangeHRM | `docker compose start` |
| Stop it (keeps your data) | `docker compose stop` |
| See errors | `docker compose logs orangehrm` or `docker compose logs db` |
| Reset to a blank install | `docker compose down -v`, then `docker compose up -d` |

`down -v` deletes your local database and all test data, so use it only for a clean restart. The web installer then runs again.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `docker: command not found` in Ubuntu | Turn on WSL integration (B1) |
| `Port is already allocated` | In your `.env`, change `OHRM_PORT=8080` to `8081`, run `docker compose up -d` again, and use `http://localhost:8081` |
| "Provided Database Not Empty" | Run `docker compose down -v`, then `docker compose up -d`, wait 2 minutes, and restart the installer in a private browser window |
| Page will not load right after start | Wait 1 to 2 minutes and refresh |
| `variable is not set` warning | You forgot `cp .env.example .env`, or you ran the command outside the `docker` folder |
| Laptop very slow | Close other apps. Two containers need a few GB of RAM |
| `npm` errors mentioning `C:\` or `UNC` paths | You are using the Windows npm inside Ubuntu. Install Node with nvm inside Ubuntu and check that `which npm` starts with `/home/` |

---

## Team rules

- **Same version:** everyone uses the 5.9.1 image from the repo file, so results are comparable.
- **Same admin login:** agreed once, never committed.
- **Local only:** run destructive, role-based and password-changing tests on your own `localhost`, never on the public demo.
- **Cypress `baseUrl`:** `http://localhost:8080` for everyone, or `8081` if you changed the port. Keep the port in a config value so a different port does not break the shared tests.
- **Same Cypress version:** `package-lock.json` pins it. After every `git pull`, run `npm install`.
- **No `npm audit fix --force`:** it can upgrade Cypress to a different major version and break the shared setup.
- **Never commit:** `.env`, `cypress.env.json`, `node_modules/`.