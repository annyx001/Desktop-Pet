// This is like a security gatekeeper between main.js and the renderer

const { contextBridge, ipcRenderer} = require('electron');

//Expose a safe, limited API to the renderer process.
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

    //Listen for a request from main to set a new alarm sound
    onSetAlarmSound: (callback) => {
        ipcRenderer.on('set-alarm-sound', (event, {audioData, mediaType}) => {
            callback(audioData, mediaType);
        });
    }
});
