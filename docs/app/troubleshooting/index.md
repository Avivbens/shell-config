---
prev: false
next:
  text: 'Permissions'
  link: '/app/troubleshooting/permissions'
---

# Troubleshooting

`shell-config` saves logs for each action that has been executed, as well as errors that may have occurred.

The log file is `macos-setup.log`. `shell-config` writes it to the first of these folders that it can write to:

1. `~/shell-config/logs/`
1. `~/Library/Logs/shell-config/`
1. `$TMPDIR/shell-config/`

The second and third folders are used when an earlier run with `sudo` left the first folder owned by root.

To read the log, run the command for the folder that has it:

```bash
tail ~/shell-config/logs/macos-setup.log
tail ~/Library/Logs/shell-config/macos-setup.log
tail "$TMPDIR/shell-config/macos-setup.log"
```

If you are having trouble with a specific action, you can search for the action name in the log file to see what went wrong.

If you are still having trouble, please [open an issue](https://github.com/Avivbens/shell-config/issues/new?assignees=&labels=&projects=&template=bug_report.md&title=).
Attaching your logs might help us understand the issue better.
