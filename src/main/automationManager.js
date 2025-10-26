/**
 * Automation Manager - Account Manager
 * Manages multiple account sessions and their lifecycle
 * Each account runs in its own browser instance with persistent session
 */

const AutomationWorker = require('../automation/automationWorker');
const AccountStorage = require('./accountStorage');

class AutomationManager {
  constructor(mainWindow) {
    this.mainWindow = mainWindow;
    this.tasks = new Map(); // taskId -> task object
    this.taskCounter = 0;
    this.accountStorage = new AccountStorage(); // Initialize account storage
  }

  /**
   * Create a new account
   * @param {Object} taskConfig - Configuration for the account
   * @returns {string} taskId - Unique identifier for the account
   */
  createTask(taskConfig) {
    this.taskCounter++;
    const taskId = `account-${this.taskCounter}`;

    const task = {
      id: taskId,
      name: taskConfig.name || `Account ${this.taskCounter}`,
      url: taskConfig.url || 'https://example.com',
      username: taskConfig.username || '',
      password: taskConfig.password || '',
      status: 'idle', // idle, running, completed, error
      progress: 0,
      logs: [],
      worker: null,
      config: taskConfig
    };

    // Save account credentials to storage
    this.accountStorage.saveAccount(taskId, {
      name: task.name,
      url: task.url,
      username: task.username,
      password: task.password
    });

    this.tasks.set(taskId, task);
    this.sendTaskUpdate(task);
    this.sendAppLog(`Account added: ${task.name}`);

    return taskId;
  }

  /**
   * Start a specific task
   * @param {string} taskId
   */
  async startTask(taskId) {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }

    if (task.status === 'running') {
      this.sendAppLog(`Task ${task.name} is already running`);
      return;
    }

    // Create a new worker for this task
    task.worker = new AutomationWorker(task, this.handleTaskEvent.bind(this));
    task.status = 'running';
    task.progress = 0;
    task.logs = [];

    this.sendTaskUpdate(task);
    this.sendAppLog(`Starting task: ${task.name}`);

    // Start the automation in the background
    task.worker.start().catch((error) => {
      this.handleTaskError(taskId, error);
    });
  }

  /**
   * Stop a specific task
   * @param {string} taskId
   */
  async stopTask(taskId) {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }

    if (task.status !== 'running') {
      this.sendAppLog(`Task ${task.name} is not running`);
      return;
    }

    this.sendAppLog(`Stopping task: ${task.name}`);

    if (task.worker) {
      await task.worker.stop();
      task.worker = null;
    }

    task.status = 'idle';
    task.progress = 0;
    this.sendTaskUpdate(task);
  }

  /**
   * Delete a task
   * @param {string} taskId
   */
  async deleteTask(taskId) {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }

    // Stop the task if it's running
    if (task.status === 'running') {
      await this.stopTask(taskId);
    }

    // Delete from account storage
    this.accountStorage.deleteAccount(taskId);

    this.tasks.delete(taskId);
    this.sendAppLog(`Account deleted: ${task.name}`);

    // Notify renderer to remove the task from UI
    this.mainWindow.webContents.send('task-deleted', { taskId });
  }

  /**
   * Clear session for a specific account
   * @param {string} taskId
   */
  async clearSession(taskId) {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`Account ${taskId} not found`);
    }

    // Stop the task if it's running
    if (task.status === 'running') {
      await this.stopTask(taskId);
    }

    // Create a temporary worker to clear session
    const tempWorker = new AutomationWorker(task, () => {});
    await tempWorker.clearSession();

    this.sendAppLog(`Session cleared for: ${task.name}`);
  }

  /**
   * Start all idle tasks
   */
  async startAllTasks() {
    const idleTasks = Array.from(this.tasks.values()).filter(
      (task) => task.status === 'idle' || task.status === 'error' || task.status === 'completed'
    );

    this.sendAppLog(`Starting ${idleTasks.length} tasks`);

    for (const task of idleTasks) {
      await this.startTask(task.id);
      // Small delay between starting tasks to prevent resource spike
      await this.sleep(100);
    }
  }

  /**
   * Stop all running tasks
   */
  async stopAllTasks() {
    const runningTasks = Array.from(this.tasks.values()).filter(
      (task) => task.status === 'running'
    );

    this.sendAppLog(`Stopping ${runningTasks.length} tasks`);

    const stopPromises = runningTasks.map((task) => this.stopTask(task.id));
    await Promise.all(stopPromises);
  }

  /**
   * Get all tasks
   * @returns {Array} Array of task objects
   */
  getAllTasks() {
    return Array.from(this.tasks.values()).map((task) => ({
      id: task.id,
      name: task.name,
      url: task.url,
      status: task.status,
      progress: task.progress,
      logs: task.logs
    }));
  }

  /**
   * Handle events from automation workers
   * @param {string} taskId
   * @param {Object} event
   */
  handleTaskEvent(taskId, event) {
    const task = this.tasks.get(taskId);
    if (!task) return;

    switch (event.type) {
      case 'log':
        task.logs.push({
          timestamp: new Date().toISOString(),
          message: event.message
        });
        this.sendTaskLog(task, event.message);
        break;

      case 'progress':
        task.progress = event.progress;
        this.sendTaskUpdate(task);
        break;

      case 'completed':
        task.status = 'completed';
        task.progress = 100;
        task.worker = null;
        this.sendTaskUpdate(task);
        this.sendAppLog(`Task completed: ${task.name}`);
        break;

      case 'error':
        this.handleTaskError(taskId, new Error(event.message));
        break;
    }
  }

  /**
   * Handle task errors
   * @param {string} taskId
   * @param {Error} error
   */
  handleTaskError(taskId, error) {
    const task = this.tasks.get(taskId);
    if (!task) return;

    task.status = 'error';
    task.worker = null;

    const errorMessage = error.message || 'Unknown error';
    task.logs.push({
      timestamp: new Date().toISOString(),
      message: `ERROR: ${errorMessage}`
    });

    this.sendTaskUpdate(task);
    this.sendTaskLog(task, `ERROR: ${errorMessage}`);
    this.sendAppLog(`Task error: ${task.name} - ${errorMessage}`);
  }

  /**
   * Send task update to renderer
   * @param {Object} task
   */
  sendTaskUpdate(task) {
    this.mainWindow.webContents.send('task-update', {
      id: task.id,
      name: task.name,
      url: task.url,
      status: task.status,
      progress: task.progress
    });
  }

  /**
   * Send task log to renderer
   * @param {Object} task
   * @param {string} message
   */
  sendTaskLog(task, message) {
    this.mainWindow.webContents.send('task-log', {
      taskId: task.id,
      message: message,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Send app-wide log to renderer
   * @param {string} message
   */
  sendAppLog(message) {
    this.mainWindow.webContents.send('app-log', {
      message: message,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Utility: Sleep function
   * @param {number} ms - Milliseconds to sleep
   */
  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

module.exports = AutomationManager;
