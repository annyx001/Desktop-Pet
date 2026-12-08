const { app, BrowserWindow, screen, Menu, ipcMain, dialog } = require('electron'); //this imports six tools from Electron
const path = require('node:path');
const { checkUpcomingMeetings } = require('./calendar');
const fs = require('fs');

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) //check if installer is running
{
  app.quit();
}

//Specifying the size of the window that will appear
const WINDOW_WIDTH = 200;
const WINDOW_HEIGHT = 200;
const WINDOW_MARGIN = 20;

//Specifying the maximum size for audio file
const MAX_AUDIO_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

function createWindow() {
  //Get screensize, workAreaSize is the size of the screen minus the taskbar/dock
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;

  const x = screenWidth - WINDOW_WIDTH - WINDOW_MARGIN;
  const y = screenHeight - WINDOW_HEIGHT - WINDOW_MARGIN;

  // create the window
  const mainWindow = new BrowserWindow({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    x,
    y,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    webPreferences: {
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
      nodeIntegration: false, // Disable Node.js integration for security
      contextIsolation: true, // Enable context isolation for security
    },
  });

  // and load the index.html of the app.
  mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);

  //For debugging
  //mainWindow.webContents.openDevTools(); 

  // Right-click context menu with the Quit option and Auto Start on Login option
  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Auto Start on Login",
      type: "checkbox",
      checked: app.getLoginItemSettings().openAtLogin, // Check if the app is set to open at login
      click: (menuItem) => {
        app.setLoginItemSettings({ openAtLogin: menuItem.checked });
      }
    },
    {
      label: 'Replace Alarm Audio',
      click: async () => {
        try {
          const result = await dialog.showOpenDialog(mainWindow, {
            filters: [{ name: 'Audio Files', extensions: ['mp3', 'wav'] }]
          });

          // Handle the selected audio file if the user didn't cancel the dialog and selected at least one file
          if (!result.canceled && result.filePaths.length > 0) {
            // Check the size of the selected file
            const fileSize = fs.statSync(result.filePaths[0]).size;

            if (fileSize > MAX_AUDIO_FILE_SIZE) {
              dialog.showErrorBox('Error', 'Selected audio file is too large. Maximum size allowed is 10 MB.');
              return;
            }

            // Copy the selected audio file to the app's userData directory
            const sourcePath = result.filePaths[0];
            const extension = path.extname(sourcePath).toLowerCase();
            const destPath = path.join(app.getPath('userData'), 'custom-alarm-sound' + extension);           
            fs.copyFileSync(sourcePath, destPath);
            console.log('Custom alarm sound copied to:', destPath);

            // Read the copied file 
            const audioData = fs.readFileSync(destPath);
            const mediaTypes = {'.mp3': 'audio/mpeg', '.wav': 'audio/wav'};
            const mediaType = mediaTypes[extension];

            //Send the audio data to the renderer process to replace the alarm sound
            mainWindow.webContents.send('set-alarm-sound', {audioData, mediaType});           
          }
        }
        catch (error) {
          dialog.showErrorBox('Error', 'Failed to replace alarm audio: ' + error.message);
        }
      }
    },
    {
      label: 'Quit',
      click: () => app.quit(),
    }
  ]);

  // Event handler for right-click context menu
  mainWindow.webContents.on('context-menu', () => {
    contextMenu.popup({ window: mainWindow });
  });
}

function startMeetingChecker() {
  // Check for meetings immediately when app starts
  checkForMeeting();

  // Then check every 3 mins 
  setInterval(checkForMeeting, 3 * 60 * 1000)
}

function checkForMeeting() {
  const allWindows = BrowserWindow.getAllWindows();

  // Only check if window exists
  if (allWindows.length == 0) return;

  const mainWindow = allWindows[0];

  checkUpcomingMeetings((meeting) => {
    console.log('Meeting reminder:', meeting.title);

    //Send IPC message to renderer to show the reminder
    mainWindow.webContents.send('show-reminder', {
      title: meeting.title,
      minutesUntil: meeting.minutesUntil,
    });
  });
}

// IPC event handler for moving the window
ipcMain.on('move-window', (event, { x, y }) => {
  const win = BrowserWindow.getFocusedWindow();
  if (win) win.setPosition(Math.round(x), Math.round(y));
});

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  createWindow();

  // Start checking for upcoming meetings every 3 minutes
  // Also check immediately when app starts
  startMeetingChecker();

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});


