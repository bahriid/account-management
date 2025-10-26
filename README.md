# Electron + Playwright Browser Automation

A modern, desktop application for managing multiple browser automation tasks using Electron and Playwright. Run concurrent browser instances with an intuitive UI and real-time monitoring.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Electron](https://img.shields.io/badge/Electron-v28-blue.svg)
![Playwright](https://img.shields.io/badge/Playwright-v1.40-green.svg)

## Features

- **Multi-Task Management**: Create and manage multiple automation tasks simultaneously
- **Real-time Monitoring**: Live status updates and progress tracking for each task
- **Independent Browser Instances**: Each task runs in its own isolated browser session
- **Modern UI**: Clean, dark-themed interface built with Tailwind CSS
- **Task Console Logs**: Individual console output for each task plus global app logs
- **Cross-Platform**: Works on Windows, macOS, and Linux
- **Easy to Extend**: Simple architecture for adding custom automation scripts

## Screenshots

The application features:
- **Header**: App branding and active task counter
- **Control Panel**: Quick actions (New Task, Start All, Stop All)
- **Task List**: Scrollable cards showing each task's status, progress, and controls
- **Global Console**: Bottom panel displaying system-wide logs

## Architecture

```
/my-automation-app
├── src/
│   ├── main/                  # Electron main process
│   │   ├── main.js           # App entry point and window management
│   │   ├── preload.js        # Secure IPC bridge
│   │   └── automationManager.js  # Task lifecycle management
│   ├── renderer/              # UI layer
│   │   ├── index.html        # Main application UI
│   │   └── renderer.js       # UI logic and event handling
│   └── automation/            # Automation logic
│       └── automationWorker.js   # Playwright automation scripts
├── dist/                      # Build output
├── screenshots/               # Auto-generated screenshots
├── package.json
├── electron-builder.json      # Build configuration
└── README.md
```

### Component Overview

1. **Main Process** (`src/main/main.js`)
   - Manages application lifecycle
   - Creates and controls windows
   - Handles IPC communication with renderer

2. **Automation Manager** (`src/main/automationManager.js`)
   - Manages task lifecycle (create, start, stop, delete)
   - Coordinates multiple automation workers
   - Sends updates to UI via IPC

3. **Automation Worker** (`src/automation/automationWorker.js`)
   - Executes Playwright automation scripts
   - Manages individual browser instances
   - Reports progress and logs back to manager

4. **Renderer Process** (`src/renderer/`)
   - Displays UI and handles user interactions
   - Communicates with main process via IPC
   - Updates UI in real-time based on task events

## Installation

### Prerequisites

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** package manager

### Setup Steps

1. **Clone or download this repository**
   ```bash
   cd my-automation-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Playwright browsers** (required for automation)
   ```bash
   npx playwright install chromium
   ```

## Usage

### Development Mode

Run the application in development mode with hot reload:

```bash
npm start
```

### Creating Tasks

1. Click the **"New Task"** button in the control panel
2. Enter a task name (e.g., "Google Search")
3. Enter the target URL (e.g., "https://google.com")
4. Click **"Create Task"**

### Running Tasks

- **Start Individual Task**: Click the green "Start" button on a task card
- **Stop Individual Task**: Click the red "Stop" button on a task card
- **Start All Tasks**: Click the "Start All" button in the control panel
- **Stop All Tasks**: Click the "Stop All" button in the control panel
- **Delete Task**: Click the "Delete" button on a task card

### Understanding Task Status

- **Idle** (Gray): Task is created but not running
- **Running** (Green, pulsing): Task is actively executing
- **Completed** (Blue): Task finished successfully
- **Error** (Red): Task encountered an error

### Monitoring Tasks

- **Progress Bar**: Shows completion percentage (0-100%)
- **Task Console**: View logs specific to each task
- **Global Console**: View system-wide logs and messages

## Adding Custom Automation

The demo automation performs these steps:
1. Opens browser to specified URL
2. Waits 2 seconds
3. Extracts page title
4. Takes a screenshot
5. Logs results
6. Closes browser

### Customizing Automation Logic

Edit `src/automation/automationWorker.js` to add your own automation steps:

```javascript
// Example: Login automation
async customAutomation() {
  // Navigate to login page
  await this.page.goto('https://example.com/login');

  // Fill in credentials
  await this.page.fill('#username', 'myusername');
  await this.page.fill('#password', 'mypassword');

  // Click login button
  await this.page.click('#login-button');

  // Wait for dashboard
  await this.page.waitForSelector('.dashboard');

  // Log success
  this.log('Login successful!');
}
```

### Common Playwright Operations

```javascript
// Click an element
await this.page.click('button#submit');

// Fill a text field
await this.page.fill('input[name="email"]', 'user@example.com');

// Wait for an element
await this.page.waitForSelector('.results');

// Extract text
const text = await this.page.textContent('h1');

// Take screenshot
await this.page.screenshot({ path: 'screenshot.png' });

// Get all elements
const items = await this.page.$$('.item');

// Execute JavaScript
const count = await this.page.evaluate(() => {
  return document.querySelectorAll('.item').length;
});
```

For more Playwright documentation, visit: [playwright.dev](https://playwright.dev/)

## Building for Production

### Build Application (unbundled)

```bash
npm run build
```

### Create Distributable Package

**For current platform:**
```bash
npm run dist
```

**Platform-specific builds:**
```bash
npm run dist:win     # Windows installer
npm run dist:mac     # macOS DMG
npm run dist:linux   # Linux AppImage
```

Output will be in the `dist/` directory.

## Configuration

### Changing Browser Settings

Edit `src/automation/automationWorker.js`:

```javascript
this.browser = await chromium.launch({
  headless: false,  // Set to true for headless mode
  slowMo: 50,      // Slow down operations (ms)
  args: ['--start-maximized']
});
```

### Viewport Size

```javascript
const context = await this.browser.newContext({
  viewport: { width: 1920, height: 1080 }
});
```

### Timeouts

```javascript
await this.page.goto(url, {
  waitUntil: 'domcontentloaded',
  timeout: 30000  // 30 seconds
});
```

## Troubleshooting

### Issue: "Browser not found"

**Solution**: Install Playwright browsers
```bash
npx playwright install chromium
```

### Issue: "Error: Electron failed to install correctly"

**Solution**: Rebuild Electron
```bash
npm rebuild electron
```

### Issue: Tasks not starting

**Check**:
1. Verify Playwright is installed: `npx playwright --version`
2. Check global console for error messages
3. Ensure URL is valid and accessible

### Issue: Screenshots not saving

**Solution**: The `screenshots/` folder is auto-created. Check file permissions.

### Issue: Application won't build

**Solution**:
```bash
rm -rf node_modules dist
npm install
npm run build
```

## Project Structure Explained

### IPC Communication Flow

```
Renderer Process          Main Process           Automation Worker
    (UI)                  (Manager)                (Playwright)
     |                        |                         |
     |--- createTask -------->|                         |
     |                        |--- new Worker --------->|
     |                        |                         |
     |<--- task-update -------|<---- event -------------|
     |<--- task-log ----------|<---- log --------------|
     |                        |                         |
     |--- startTask --------->|--- start() ------------>|
     |                        |                         |
```

### Security

- **Context Isolation**: Renderer process is isolated from Node.js
- **Preload Script**: Exposes only specific IPC methods to renderer
- **No Direct Access**: Renderer cannot access main process directly

## Advanced Features

### Running Multiple Browser Types

Modify `automationWorker.js` to use different browsers:

```javascript
const { chromium, firefox, webkit } = require('playwright');

// Use Firefox
this.browser = await firefox.launch({ headless: false });

// Use WebKit (Safari engine)
this.browser = await webkit.launch({ headless: false });
```

### Adding Task Configuration Options

Extend the task creation modal in `index.html` to add more options:

```html
<div>
  <label>Browser Type</label>
  <select id="browserType">
    <option value="chromium">Chrome</option>
    <option value="firefox">Firefox</option>
    <option value="webkit">Safari</option>
  </select>
</div>
```

Then use it in `automationWorker.js`:

```javascript
const browserType = this.task.config.browserType || 'chromium';
this.browser = await playwright[browserType].launch();
```

### Scheduling Tasks

You can add scheduling functionality using Node.js timers:

```javascript
// In automationManager.js
scheduleTask(taskId, delayMs) {
  setTimeout(() => {
    this.startTask(taskId);
  }, delayMs);
}
```

## Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Resources

- [Electron Documentation](https://www.electronjs.org/docs)
- [Playwright Documentation](https://playwright.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)

## Support

For issues and questions:
1. Check the Troubleshooting section above
2. Review the [Playwright documentation](https://playwright.dev/)
3. Review the [Electron documentation](https://www.electronjs.org/docs)

## Changelog

### v1.0.0 (Initial Release)
- Multi-task browser automation
- Real-time status monitoring
- Individual task controls
- Global console logging
- Screenshot capture
- Cross-platform support

---

**Happy Automating!** 🚀
#   a c c o u n t - m a n a g e m e n t  
 