/**
 * Electron Main Process
 * Handles window creation, IPC communication, and app lifecycle
 */

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const AutomationManager = require('./automationManager');

// Keep a global reference of the window object
let mainWindow;
let automationManager;

/**
 * Create the main application window
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    titleBarStyle: 'default',
    backgroundColor: '#1a1a1a',
    show: false
  });

  // Load the index.html of the app
  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Open DevTools in development mode (optional)
  // mainWindow.webContents.openDevTools();

  // Emitted when the window is closed
  mainWindow.on('closed', function () {
    mainWindow = null;
  });

  // Initialize automation manager
  automationManager = new AutomationManager(mainWindow);
}

/**
 * App lifecycle events
 */

// This method will be called when Electron has finished initialization
app.whenReady().then(createWindow);

// Quit when all windows are closed
app.on('window-all-closed', function () {
  // On macOS it is common for applications to stay open until the user explicitly quits
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', function () {
  // On macOS it's common to re-create a window when the dock icon is clicked
  if (mainWindow === null) {
    createWindow();
  }
});

// Clean up before quitting
app.on('before-quit', () => {
  if (automationManager) {
    automationManager.stopAllTasks();
  }
});

/**
 * IPC Communication Handlers
 * Handle messages from the renderer process
 */

// Create a new automation task
ipcMain.handle('create-task', async (event, taskConfig) => {
  try {
    const taskId = automationManager.createTask(taskConfig);
    return { success: true, taskId };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Start a specific task
ipcMain.handle('start-task', async (event, taskId) => {
  try {
    await automationManager.startTask(taskId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Stop a specific task
ipcMain.handle('stop-task', async (event, taskId) => {
  try {
    await automationManager.stopTask(taskId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Delete a task
ipcMain.handle('delete-task', async (event, taskId) => {
  try {
    await automationManager.deleteTask(taskId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Clear session for an account
ipcMain.handle('clear-session', async (event, taskId) => {
  try {
    await automationManager.clearSession(taskId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Start all tasks
ipcMain.handle('start-all-tasks', async () => {
  try {
    await automationManager.startAllTasks();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Stop all tasks
ipcMain.handle('stop-all-tasks', async () => {
  try {
    await automationManager.stopAllTasks();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Get all tasks
ipcMain.handle('get-tasks', async () => {
  try {
    const tasks = automationManager.getAllTasks();
    return { success: true, tasks };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Handle app logs
ipcMain.on('app-log', (event, message) => {
  console.log('[Renderer]:', message);
});
