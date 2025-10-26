# Project Structure

```
twitter-auto/
├── src/                           # Source code directory
│   ├── main/                      # Electron main process
│   │   ├── main.js               # Application entry point, window management
│   │   ├── preload.js            # Secure IPC bridge (contextBridge)
│   │   └── automationManager.js  # Task lifecycle and worker coordination
│   │
│   ├── renderer/                  # UI layer (renderer process)
│   │   ├── index.html            # Main application interface (Tailwind CSS)
│   │   └── renderer.js           # UI logic, event handling, IPC communication
│   │
│   └── automation/                # Browser automation logic
│       └── automationWorker.js   # Playwright automation scripts
│
├── dist/                          # Build output (created after build)
├── screenshots/                   # Auto-generated screenshots (created at runtime)
├── output/                        # Data output directory (created at runtime)
├── downloads/                     # File downloads (created at runtime)
│
├── package.json                   # Project dependencies and scripts
├── electron-builder.json          # Electron build configuration
├── .gitignore                    # Git ignore rules
├── .npmrc                        # NPM configuration
│
├── README.md                      # Main documentation
├── QUICKSTART.md                 # Quick start guide
├── EXAMPLES.md                   # Custom automation examples
├── CONTRIBUTING.md               # Contribution guidelines
├── LICENSE                       # MIT License
└── PROJECT_STRUCTURE.md          # This file

```

## File Descriptions

### Main Process Files

**`src/main/main.js`**
- Application entry point
- Creates and manages Electron windows
- Sets up IPC handlers
- Manages application lifecycle events
- Initializes AutomationManager

**`src/main/preload.js`**
- Security bridge between main and renderer processes
- Exposes safe IPC methods via contextBridge
- Prevents direct Node.js access from renderer
- Implements context isolation for security

**`src/main/automationManager.js`**
- Manages multiple automation tasks
- Creates, starts, stops, and deletes tasks
- Coordinates AutomationWorker instances
- Sends updates to renderer via IPC
- Handles task events and errors

### Renderer Process Files

**`src/renderer/index.html`**
- Main application UI
- Uses Tailwind CSS via CDN
- Contains:
  - Header with app title and task counter
  - Control panel (New Task, Start All, Stop All)
  - Task list area (scrollable)
  - Global console panel
  - New task modal dialog

**`src/renderer/renderer.js`**
- UI logic and event handling
- State management for tasks
- IPC communication with main process
- Real-time UI updates
- Task card creation and management
- Console logging (task-level and global)

### Automation Files

**`src/automation/automationWorker.js`**
- Playwright automation implementation
- Manages individual browser instances
- Default demo automation:
  1. Launch browser
  2. Navigate to URL
  3. Extract page title
  4. Take screenshot
  5. Log results
  6. Close browser
- Customizable for any automation workflow

### Configuration Files

**`package.json`**
- Project metadata
- Dependencies (Electron, Playwright)
- NPM scripts:
  - `npm start` - Development mode
  - `npm run build` - Build app
  - `npm run dist` - Create installer
  - Platform-specific builds

**`electron-builder.json`**
- Build configuration for electron-builder
- Platform-specific settings (Windows, macOS, Linux)
- Installer configurations
- File inclusion/exclusion rules

**`.gitignore`**
- Git ignore patterns
- Excludes node_modules, dist, screenshots
- OS and IDE files

**`.npmrc`**
- NPM configuration
- Electron mirror settings

### Documentation Files

**`README.md`**
- Complete project documentation
- Installation instructions
- Usage guide
- Architecture explanation
- Customization guide
- Troubleshooting
- API references

**`QUICKSTART.md`**
- 5-minute quick start guide
- Essential commands
- First task walkthrough

**`EXAMPLES.md`**
- Custom automation examples:
  - Form filling
  - Data scraping
  - Login automation
  - Multi-page testing
  - File downloads
  - Infinite scrolling

**`CONTRIBUTING.md`**
- Contribution guidelines
- Code style guide
- Pull request process

**`LICENSE`**
- MIT License

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Electron Application                     │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌────────────────────┐         ┌────────────────────┐      │
│  │  Renderer Process  │   IPC   │   Main Process     │      │
│  │                    │◄───────►│                    │      │
│  │  - index.html      │         │  - main.js         │      │
│  │  - renderer.js     │         │  - preload.js      │      │
│  │  - Tailwind CSS    │         │  - automation      │      │
│  │                    │         │    Manager         │      │
│  └────────────────────┘         └──────────┬─────────┘      │
│                                             │                 │
│                                             │ Creates/Manages │
│                                             ▼                 │
│                                  ┌──────────────────┐        │
│                                  │ Automation       │        │
│                                  │ Worker           │        │
│                                  │ (Playwright)     │        │
│                                  └──────────────────┘        │
│                                             │                 │
│                                             │ Controls        │
│                                             ▼                 │
│                                  ┌──────────────────┐        │
│                                  │ Browser Instance │        │
│                                  │ (Chromium)       │        │
│                                  └──────────────────┘        │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### Creating a Task
1. User clicks "New Task" in UI (renderer)
2. Renderer sends `create-task` IPC message to main
3. AutomationManager creates task object
4. Manager sends `task-update` event back to renderer
5. Renderer updates UI with new task card

### Starting a Task
1. User clicks "Start" button (renderer)
2. Renderer sends `start-task` IPC message to main
3. AutomationManager creates AutomationWorker
4. Worker launches Playwright browser
5. Worker executes automation steps
6. Worker sends events (log, progress) to manager
7. Manager forwards events to renderer via IPC
8. Renderer updates UI in real-time

### Task Communication Flow
```
UI Event → Renderer → IPC → Main → Manager → Worker → Browser
                                                         │
Browser Results ← Renderer ← IPC ← Main ← Manager ← Worker
```

## Key Technologies

- **Electron**: Desktop application framework
- **Playwright**: Browser automation library
- **Tailwind CSS**: Utility-first CSS framework (via CDN)
- **IPC**: Inter-Process Communication (Electron)
- **Node.js**: JavaScript runtime
- **Chromium**: Default browser engine

## Security Features

1. **Context Isolation**: Renderer cannot access Node.js directly
2. **Preload Script**: Whitelisted IPC methods only
3. **No Node Integration**: Disabled in renderer process
4. **Sandboxed Environment**: Restricted file system access

## Extensibility Points

1. **Custom Automations**: Modify `automationWorker.js`
2. **UI Customization**: Edit `index.html` and Tailwind classes
3. **Task Configuration**: Extend task config options
4. **Browser Settings**: Configure Playwright launch options
5. **Event Handling**: Add new IPC events for custom features

## Runtime Directories

These directories are created automatically at runtime:

- `screenshots/` - Stores task screenshots
- `output/` - Stores scraped data and reports
- `downloads/` - Stores downloaded files
- `dist/` - Build output (after running build command)

## Dependencies

### Production Dependencies
- `electron`: ^28.0.0
- `playwright`: ^1.40.0

### Development Dependencies
- `electron-builder`: ^24.9.1

## Build Output

After running `npm run dist`, the following will be created:

```
dist/
├── win-unpacked/          # Unpacked Windows build
├── Builder Automation Setup.exe  # Windows installer
├── mac/                   # macOS build
├── Builder Automation.dmg # macOS installer
└── Builder Automation.AppImage  # Linux AppImage
```

## Next Steps

1. Install dependencies: `npm install`
2. Install Playwright browsers: `npx playwright install chromium`
3. Read [QUICKSTART.md](QUICKSTART.md) for first run
4. Explore [EXAMPLES.md](EXAMPLES.md) for automation ideas
5. Customize `automationWorker.js` for your needs
