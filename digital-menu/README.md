# AfriPot Cuisine digital menu

The public menu is your printed menu, page for page, without the prices. You add prices and manage items in the admin.

## Run it on your computer

1. Install Node.js (the LTS version) from https://nodejs.org
2. Unzip this folder and double-click `start.bat`. On Mac or Linux run `npm install`, then `npm start`.
3. The window shows the addresses and a **setup code** for your computer. Open the admin, enter the code and create your owner account.

| | |
|---|---|
| Public menu | http://localhost:3000/ |
| Admin | http://localhost:3000/admin/ |
| On a phone | The "On your phone" address in the window. The phone must be on the same Wi-Fi. |

Your prices, items and photos are saved in the `data` folder. They stay after you close the window or restart the computer. Do not delete that folder.

## Put it online on Netlify

The menu goes up as its own Netlify project beside your main website, so your website does not change.

1. Open Netlify, Projects. Drag the zip file into the "Drag and drop your project folder" area. Use the fresh zip, not a folder where you already ran `start.bat`.
2. Netlify installs and builds the project, and creates the database with the menu inside.
3. In the new project, open Domain management, Add a domain, and add `menu.afripotcuisine.kitchen`.
4. If the project is private, make it public with the Private project button.
5. Open `https://menu.afripotcuisine.kitchen/admin/` and create your owner account with the code in `AfriPot setup code.txt`.
6. If you already entered prices on your computer: there, open Settings, Download backup. In the online admin, open Settings, Restore from file.
7. Scan the QR code with a phone. When the menu opens, download the PDF from the QR code page and print it.

To update the menu later, open its own project in Netlify first, then Deploys, and drop the new zip under "Need to update your project?". Dropping it on the Projects page makes a second, separate project.

If dragging does not work, use a command window in this folder:

```
npx netlify-cli login
npx netlify-cli deploy --prod --site-name afripot-menu --team afripot-cusine
```

The QR code holds the address `https://menu.afripotcuisine.kitchen`. It stays the same when you change prices or items, and also if you move to another host later, as long as you keep that address.

Another host works too: any Node.js server with a Postgres database. Set `DATABASE_URL` and `SETUP_CODE`, run `npm run migrate`, then `npm start` behind HTTPS.

### Publish from GitHub instead of dragging a zip

This folder is part of the website repository. To publish every change automatically, link the menu's own Netlify project (the one with menu.afripotcuisine.kitchen) to the repository and set **Base directory** to `digital-menu`. The build command and publish folder come from `netlify.toml` here. The database, prices and accounts stay as they are.

Never edit a file in `netlify/database/migrations` that is already online. Add a new one.

## How it behaves

- **Unchanged text** uses the original lettering from your PDF, at its exact position.
- **Prices and changed text** use the closest free fonts. With a Creative Cloud plan, add an Adobe Fonts project ID in Settings to use the original Acumin font.
- **A new item** takes the place of a deleted item in its category. If there is no free place, it goes on an extra page with the same background, right after that category's page.
- **A hidden or deleted item** leaves its space empty, so nothing else moves.
- **Dish photos** open when a customer taps the item.
- **Old printed prices** are visible only in the admin, as "Was 3,000". Tap one to use it again.

## For developers

| Folder | What is in it |
|---|---|
| `web/` | Public menu (`menu.js`, `render.js`) and admin (`admin/`, React) |
| `web/public/data/` | Page layouts and lettering taken from the PDF |
| `server/` | API, login and database (Hono, Postgres) |
| `netlify/` | Netlify function and database migrations, including the full original menu |
| `test/` | `npm test` |

After changing anything in `web/`, run `npm run build`.

Lost the owner password with no other owner? Delete the row in the `users` table; the setup screen comes back when no accounts are left.
