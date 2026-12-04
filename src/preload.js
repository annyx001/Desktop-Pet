// This is like a security gatekeeper between main.js and the renderer

const { contextBridge, ipcRenderer} = require('electron');

//Expose a safe, limited API to the renderer procoess
contextBridge.exposeInMainWorld('electronAPI', 
{
    //Listen for meeting reminders from main and tells the renderer to show the reminder
    onShowReminder: (callback) => {
        ipcRenderer.on('show-reminder', (event, meeting) => {
            callback(meeting);
        });
    },

    //Send a request from the renderer to main to move the window to a new position
    moveWindow: (x,y) => {
        ipcRenderer.send('move-window', {x,y});
    }, 
});
