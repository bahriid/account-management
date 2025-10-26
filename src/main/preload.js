/**
 * Preload Script
 * Exposes safe IPC methods to the renderer process via contextBridge
 * This maintains security by not exposing Node.js directly to the renderer
 */

const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Account management
  createTask: (taskConfig) => ipcRenderer.invoke('create-task', taskConfig),
  startTask: (taskId) => ipcRenderer.invoke('start-task', taskId),
  stopTask: (taskId) => ipcRenderer.invoke('stop-task', taskId),
  deleteTask: (taskId) => ipcRenderer.invoke('delete-task', taskId),
  clearSession: (taskId) => ipcRenderer.invoke('clear-session', taskId),
  startAllTasks: () => ipcRenderer.invoke('start-all-tasks'),
  stopAllTasks: () => ipcRenderer.invoke('stop-all-tasks'),
  getTasks: () => ipcRenderer.invoke('get-tasks'),

  // Event listeners for updates from main process
  onTaskUpdate: (callback) => {
    ipcRenderer.on('task-update', (event, data) => callback(data));
  },

  onTaskLog: (callback) => {
    ipcRenderer.on('task-log', (event, data) => callback(data));
  },

  onAppLog: (callback) => {
    ipcRenderer.on('app-log', (event, data) => callback(data));
  },

  // Send logs to main process
  sendLog: (message) => ipcRenderer.send('app-log', message)
});
