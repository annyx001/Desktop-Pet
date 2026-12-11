# Desktop Pet 

An animated cat companion that sits on your screen and reminds you of upcoming Google Calendar meetings

**Note**
This app is currently in development and has **not been published** yet.
Because of this:
- Only users explicitly added by me can use the Google Calendar integration
- If you haven't been added as an authorized user, the app will not be able to connect to your Google Calendar

![Desktop Friend](src/assets/the-result.png)
![Right-Click-Menu_Options](src/assets/Right-Click-Menu-Options.png)

## Features
- Animated cat character that lives on your desktop
- Google Calendar integration with meeting reminders
- Sound alerts when meetings are approaching (within 5 mins)
- Speech bubble notifications with dismiss button
- Draggable — move your character anywhere on screen
- Transparent, frameless window — floats over everything
- Optional auto start when you log in to your computer
- Option to load in a custom alarm sound (.mp3 or .wav) 

---

## Prerequisites

Before running this project make sure you have the following installed:

- **Node.js** (v20 or higher) — download at [nodejs.org](https://nodejs.org)
- **Git** — download at [git-scm.com](https://git-scm.com)
- A **Google Account** to connect your calendar

---

## Installation

### Step 1 — Clone the repository
```bash
git clone https://github.com/annyx001/Desktop-Pet.git
cd Desktop-Pet
```

### Step 2 — Install dependencies
```bash
npm install
```

This also installs Electron and Electron Forge, so there's nothing else to install separately. If `npm start` later says Electron failed to install, see [Troubleshooting](#troubleshooting).

### Step 3 — Set up Google Calendar API

You need to get your own Google Calendar API credentials:

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project called `Desktop Friend`
3. Enable the **Google Calendar API**
4. Go to **APIs & Services → Credentials**
5. Click **Create Credentials → OAuth Client ID**
6. Select **Desktop app** as the application type
7. Download the credentials file **right away**, from the dialog that appears after you click Create
   > Google only lets you download the client secret at creation time. If you lose the file, create a new OAuth client and download that one instead.
8. Rename it to `credentials.json`
9. Place it in the `src/` folder:
```
Desktop-Pet/
└── src/
    └── credentials.json   ← put it here
```

> Don't commit your `credentials.json` file - it is already in `.gitignore`

### Step 4 — Run the app

**Windows:**
```powershell
npm start
```

**Mac:**
```bash
npm start
```

### Step 5 — Connect your Google Calendar

The first time you run the app:
1. Your browser will open automatically to a Google login page
2. Sign in with your Google account
3. Click **Allow** to grant calendar read access
4. Your browser will show **"Connected successfully!"**
5. Close the tab and go back to Desktop Friend

> You only need to do this once - your login is saved locally (in a token.json file)

---

## How to Use

- **Meeting reminders** — the cat will animate and a speech bubble will appear 5 minutes before any Google Calendar event
- **Dismiss reminder** — click the red ✕ button on the speech bubble
- **Move the cat** — click and drag it anywhere on your screen
- **Auto start on login** — right-click the cat and check or uncheck **Auto Start on Login** (off by default)
- **Quit** — right-click the cat and select Quit

---

## Debugging

- **Main process** (`main.js`, `calendar.js`): open the project in VS Code and press **F5**. The included `.vscode/launch.json` launches the app through Electron Forge so breakpoints work.
- **Renderer** (`renderer.js`, HTML/CSS): uncomment `mainWindow.webContents.openDevTools();` in `main.js` to open Chrome DevTools next to the cat.
- `console.log` output from the main process shows up in the terminal where you ran `npm start`.

---

## Troubleshooting

**"Electron failed to install correctly" when running `npm start`**

This can happen on a fresh clone, for example when setting up the project on a new computer. 
Learned this the hard way so making a notes here for future references.

Newer versions of npm can block Electron's install script, so the Electron program never downloads. Run:

```bash
npm install-scripts approve electron
npm install
```

If it still fails, delete the `node_modules/electron` folder and run `npm install` again.

If `node_modules/electron/dist` still has no `electron.exe`, extract it by hand. The zip is usually already downloaded to Electron's cache. Find it with:

```bash
node -e "require('@electron/get').downloadArtifact({version: require('./node_modules/electron/package.json').version, artifactName: 'electron'}).then(console.log)"
```

Then in PowerShell, replacing `<zip path>` with the path printed above:

```powershell
Expand-Archive -Path "<zip path>" -DestinationPath "node_modules\electron\dist" -Force
"electron.exe" | Out-File -FilePath node_modules\electron\path.txt -Encoding ascii -NoNewline
```

**"ENOENT: no such file or directory ... credentials.json"**

The app can't find your Google credentials. Make sure `credentials.json` is in the `src/` folder (see Step 3).

---

## Windows Specific Notes

If you get a PowerShell execution policy error when running npm commands:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

---

## Mac Specific Notes

If you see an "unverified developer" warning when running the app:
- Open **System Preferences → Security & Privacy**
- Click **"Open Anyway"**

---

## Project Structure
```
Desktop-Pet/
├── src/
│   ├── main.js          → Main process (window, OS controls)
│   ├── preload.js       → Security bridge
│   ├── renderer.js      → Frontend logic and animations
│   ├── index.html       → App structure
│   ├── index.css        → Styles and animations
│   ├── calendar.js      → Google Calendar integration
│   └── assets/          → Sprite images and sounds
├── .vscode/
│   └── launch.json      → VS Code debug configuration
├── forge.config.js      → Electron Forge build and packaging settings
├── .gitignore
├── package.json
└── README.md
```

---

## Tech Stack

- **Electron** — cross-platform desktop app framework
- **JavaScript** — main language
- **Google Calendar API** — calendar integration
- **Node.js** — backend runtime
- **Webpack** — bundler

---
