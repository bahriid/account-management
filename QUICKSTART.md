# Quick Start Guide

Get up and running with Electron + Playwright Browser Automation in 5 minutes!

## Installation

```bash
# 1. Install dependencies
npm install

# 2. Install Playwright browsers (required)
npx playwright install chromium
```

## Run the App

```bash
npm start
```

## First Steps

1. **Create a Task**
   - Click "New Task" button
   - Enter task name: "Test Google"
   - Enter URL: "https://google.com"
   - Click "Create Task"

2. **Start the Task**
   - Click the green "Start" button on your task card
   - Watch the browser open automatically
   - Monitor progress in the task console
   - See the screenshot saved in `screenshots/` folder

3. **View Results**
   - Check the task console for logs
   - Progress bar shows completion status
   - Status badge shows task state
   - Screenshots are saved automatically

## What Happens During Demo Automation?

The default automation:
1. ✅ Launches Chromium browser
2. ✅ Navigates to your specified URL
3. ✅ Waits 2 seconds
4. ✅ Extracts page title
5. ✅ Takes a screenshot
6. ✅ Logs all actions
7. ✅ Closes browser

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Customize automation in `src/automation/automationWorker.js`
- Add your own automation scripts
- Build for production with `npm run dist`

## Common Commands

```bash
npm start          # Run in development mode
npm run build      # Build application
npm run dist       # Create installer
npm run dist:win   # Windows installer
npm run dist:mac   # macOS DMG
```

## Need Help?

Check the [README.md](README.md) troubleshooting section or the full documentation.

Happy automating! 🚀
