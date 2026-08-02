const {
  Menu,
  shell,
  globalShortcut,
  BrowserWindow,
  dialog
} = require('electron')
const { configDir, toggleGlobalShortcut } = require('./utils.js')
const config = require('./config.js')
const pkg = require('./package.json')

function sendAction(action, ...args) {
  const [win] = BrowserWindow.getAllWindows()
  if (win) {
    win.restore()
    win.webContents.send(action, ...args)
  }
}

function updateMenu(opts) {
  Menu.setApplicationMenu(createMenu(opts))
}

function createMenu(opts) {
  const toggleAppAccelerator =
    config.get('shortcut.toggleApp') || 'CmdOrCtrl+Shift+D'
  const toggleAppAcceleratorRegistered = globalShortcut.isRegistered(
    toggleAppAccelerator
  )

  const preferences = [
    {
      label: 'Preferences',
      submenu: [
        {
          label: 'Custom CSS',
          async click() {
            shell.openPath(configDir('custom.css'))
          }
        },
        {
          label: 'Custom JS',
          async click() {
            shell.openPath(configDir('custom.js'))
          }
        },
        {
          label: `${
            toggleAppAcceleratorRegistered ? 'Disable' : 'Enable'
          } Global Shortcut`,
          click() {
            toggleGlobalShortcut({
              name: 'toggleApp',
              registered: toggleAppAcceleratorRegistered,
              accelerator: toggleAppAccelerator,
              action: opts.toggleWindow
            })
            updateMenu(opts)
          }
        }
      ]
    },
    {
      type: 'separator'
    }
  ]

  const checkForUpdates = {
    label: 'Check for Updates',
    async click(item, focusedWindow) {
      if (!focusedWindow) return

      try {
        const res = await fetch(
          'https://api.github.com/repos/egoist/devdocs-desktop/releases/latest',
          { headers: { Accept: 'application/vnd.github.v3+json' } }
        )
        const latest = await res.json()

        if (compareSemver(latest.tag_name.slice(1), pkg.version) === 1) {
          const { response } = await dialog.showMessageBox(
            focusedWindow,
            {
              type: 'info',
              message: 'New update available!',
              detail: 'A new release (' + latest.tag_name + ') is available.',
              buttons: ['View on GitHub', 'Cancel'],
              defaultId: 0
            }
          )
          if (response === 0) {
            shell.openExternal(
              'https://github.com/egoist/devdocs-desktop/releases/latest'
            )
          }
        } else {
          dialog.showMessageBox(focusedWindow, {
            message: 'No updates',
            detail: 'v' + pkg.version + ' is the latest version.'
          })
        }
      } catch {
        dialog.showMessageBox(focusedWindow, {
          message: 'Update check failed',
          detail: 'Could not reach GitHub. Try again later.',
        })
      }
    }
  }

  const template = [
    {
      label: 'DevDocs',
      submenu: [
        {
          role: 'about'
        },
        checkForUpdates,
        {
          type: 'separator'
        },
        ...preferences,
        {
          role: 'services',
          submenu: []
        },
        {
          type: 'separator'
        },
        {
          role: 'hide'
        },
        {
          role: 'hideothers'
        },
        {
          role: 'unhide'
        },
        {
          type: 'separator'
        },
        {
          role: 'quit'
        }
      ]
    },
    {
      label: 'File',
      submenu: [
        {
          label: 'New Tab',
          accelerator: 'CmdOrCtrl+T',
          click() {
            const win = BrowserWindow.getFocusedWindow()
            if (win) win.emit('new-window-for-tab')
          }
        },
        {
          label: 'Close Tab',
          accelerator: 'CmdOrCtrl+W',
          click() {
            const win = BrowserWindow.getFocusedWindow()
            if (win) win.close()
          }
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        {
          role: 'undo'
        },
        {
          role: 'redo'
        },
        {
          type: 'separator'
        },
        {
          role: 'cut'
        },
        {
          role: 'copy'
        },
        {
          role: 'paste'
        },
        {
          role: 'pasteandmatchstyle'
        },
        {
          role: 'delete'
        },
        {
          role: 'selectall'
        },
        {
          type: 'separator'
        },
        {
          label: 'Speech',
          submenu: [
            {
              role: 'startspeaking'
            },
            {
              role: 'stopspeaking'
            }
          ]
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Reset Text Size',
          accelerator: 'CmdOrCtrl+0',
          click() {
            sendAction('zoom-reset')
          }
        },
        {
          label: 'Increase Text Size',
          accelerator: 'CmdOrCtrl+Plus',
          click() {
            sendAction('zoom-in')
          }
        },
        {
          label: 'Decrease Text Size',
          accelerator: 'CmdOrCtrl+-',
          click() {
            sendAction('zoom-out')
          }
        },
        {
          type: 'separator'
        },
        {
          label: 'Search In Page',
          accelerator: 'CmdOrCtrl+F',
          click(item, focusedWindow) {
            focusedWindow.webContents.send('open-search')
          }
        },
        {
          type: 'separator'
        },
        {
          label: 'Reload',
          accelerator: 'CmdOrCtrl+R',
          click(item, focusedWindow) {
            if (focusedWindow) focusedWindow.reload()
          }
        },
        {
          label: 'Toggle Developer Tools',
          accelerator: 'Alt+Command+I',
          click(item, focusedWindow) {
            if (focusedWindow) focusedWindow.webContents.toggleDevTools()
          }
        }
      ]
    },
    {
      role: 'window'
    },
    {
      role: 'help',
      submenu: [
        {
          label: 'Report Issues',
          click() {
            shell.openExternal(
              'http://github.com/egoist/devdocs-desktop/issues/new'
            )
          }
        }
      ]
    }
  ]

  return Menu.buildFromTemplate(template)
}

function compareSemver(a, b) {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    if (pa[i] > pb[i]) return 1
    if (pa[i] < pb[i]) return -1
  }
  return 0
}

module.exports = createMenu
