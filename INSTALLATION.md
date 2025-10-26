# Installation & Setup Guide

Complete installation instructions for the Electron + Playwright Browser Automation application.

## System Requirements

### Minimum Requirements
- **Operating System**: Windows 10/11, macOS 10.13+, or Linux (Ubuntu 18.04+)
- **Node.js**: Version 16.x or higher
- **RAM**: 4 GB minimum (8 GB recommended)
- **Disk Space**: 1 GB for application + dependencies
- **Internet Connection**: Required for initial setup

### Recommended
- Node.js 18.x or 20.x
- 8 GB RAM or more
- SSD storage for better performance

## Step-by-Step Installation

### 1. Install Node.js

If you don't have Node.js installed:

**Windows:**
1. Download from [nodejs.org](https://nodejs.org/)
2. Run the installer
3. Follow installation wizard
4. Verify: Open Command Prompt and run:
   ```bash
   node --version
   npm --version
   ```

**macOS:**
```bash
# Using Homebrew
brew install node

# Or download from nodejs.org
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 2. Clone or Download Project

**Option A: Download ZIP**
1. Download the project ZIP file
2. Extract to your desired location
3. Open terminal/command prompt in the extracted folder

**Option B: Git Clone** (if using Git)
```bash
git clone <repository-url>
cd electron-playwright-automation
```

### 3. Install Project Dependencies

```bash
# Navigate to project directory
cd twitter-auto

# Install dependencies
npm install
```

This will install:
- Electron (~200 MB)
- Playwright (~50 MB)
- electron-builder and other dev tools

**Note**: This may take 5-10 minutes depending on your internet speed.

### 4. Install Playwright Browsers

Playwright needs to download browser binaries:

```bash
npx playwright install chromium
```

**Optional**: Install other browsers
```bash
# Install Firefox
npx playwright install firefox

# Install WebKit (Safari engine)
npx playwright install webkit

# Install all browsers
npx playwright install
```

Browser binaries are ~300 MB each.

### 5. Verify Installation

Check that everything is installed correctly:

```bash
# Check Node.js
node --version
# Should show: v16.x.x or higher

# Check npm
npm --version
# Should show: 8.x.x or higher

# Check Playwright
npx playwright --version
# Should show: Version 1.40.x or similar

# List installed browsers
npx playwright list-browsers
```

### 6. Run the Application

```bash
npm start
```

The application window should open. If successful, you'll see:
- Application window with dark theme
- "Browser Automation" title in header
- "New Task" button
- Empty task list
- Global console at bottom

## Troubleshooting Installation

### Error: "npm not found"

**Solution**: Node.js not installed or not in PATH
```bash
# Reinstall Node.js from nodejs.org
# Make sure "Add to PATH" is checked during installation
```

### Error: "Cannot find module 'electron'"

**Solution**: Dependencies not installed
```bash
rm -rf node_modules
npm install
```

### Error: "Playwright browsers not found"

**Solution**: Install browsers
```bash
npx playwright install chromium
```

### Error: "EACCES: permission denied"

**Solution**: Fix npm permissions (Linux/macOS)
```bash
sudo chown -R $USER:$GROUP ~/.npm
sudo chown -R $USER:$GROUP ~/.config
```

### Error: Port already in use

**Solution**: Another Electron app might be running
```bash
# Windows
taskkill /F /IM electron.exe

# macOS/Linux
pkill electron
```

### Slow Installation

**Solutions**:
1. Use a faster internet connection
2. Configure npm mirror:
   ```bash
   npm config set registry https://registry.npmmirror.com
   ```
3. Install without optional dependencies:
   ```bash
   npm install --no-optional
   ```

### Windows Defender / Antivirus Blocking

**Solution**:
1. Temporarily disable antivirus during installation
2. Add project folder to antivirus exceptions
3. Allow Node.js and Electron in firewall

## Platform-Specific Notes

### Windows

- **Windows Defender**: May flag Electron apps as suspicious
  - Solution: Add exception for the project folder
- **Long Path Support**: Enable if you get path too long errors
  - Run in admin PowerShell: `Set-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" -Name "LongPathsEnabled" -Value 1`

### macOS

- **Gatekeeper**: May prevent Electron from running
  - Solution: `sudo xattr -r -d com.apple.quarantine /path/to/app`
- **Permissions**: Grant permissions for accessibility if needed
  - System Preferences → Security & Privacy → Accessibility

### Linux

- **Dependencies**: Some systems need additional libraries
  ```bash
  # Ubuntu/Debian
  sudo apt-get install libgtk-3-0 libnotify4 libnss3 libxss1 libxtst6 xdg-utils libatspi2.0-0 libdrm2 libgbm1 libxcb-dri3-0
  ```

## Uninstalling

To completely remove the application:

```bash
# 1. Delete project folder
rm -rf twitter-auto

# 2. Clear npm cache (optional)
npm cache clean --force

# 3. Remove Playwright browsers (optional)
rm -rf ~/.cache/ms-playwright  # Linux/macOS
# Windows: %USERPROFILE%\AppData\Local\ms-playwright
```

## Updating Dependencies

To update to latest versions:

```bash
# Update npm
npm install -g npm@latest

# Update project dependencies
npm update

# Update Playwright
npm install playwright@latest
npx playwright install chromium
```

## Offline Installation

If you need to install on a machine without internet:

1. On a machine WITH internet:
   ```bash
   npm install
   npm pack
   npx playwright install chromium
   # Copy node_modules and .cache folders
   ```

2. Transfer files to offline machine:
   - Project folder
   - node_modules folder
   - Playwright browsers from ~/.cache/ms-playwright

3. On offline machine:
   ```bash
   npm start
   ```

## Next Steps

After successful installation:

1. Read [QUICKSTART.md](QUICKSTART.md) - Get started in 5 minutes
2. Read [README.md](README.md) - Full documentation
3. Check [EXAMPLES.md](EXAMPLES.md) - Automation examples
4. Try creating your first task!

## Getting Help

If installation fails:

1. Check Node.js and npm versions
2. Review error messages carefully
3. Check [README.md](README.md) troubleshooting section
4. Ensure you have adequate disk space
5. Try on a different network
6. Check GitHub Issues for similar problems

## Verification Checklist

Before running the app, verify:

- [ ] Node.js 16+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Dependencies installed (`node_modules` folder exists)
- [ ] Playwright installed (`npx playwright --version`)
- [ ] Chromium browser installed (`npx playwright list-browsers`)
- [ ] No error messages during installation
- [ ] At least 1 GB free disk space

## Success!

If `npm start` opens the application window, you're ready to start automating!

🚀 Happy Automating!
