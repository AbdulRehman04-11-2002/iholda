# How to See Metro Bundler Output

## Method 1: Start Metro Separately (Recommended)

1. Open a **new terminal window**
2. Navigate to your project:
   ```bash
   cd /Users/mod/Documents/projects/iHolda
   ```
3. Start Metro with cache reset:
   ```bash
   npm start -- --reset-cache
   ```
4. **Keep this terminal open** - all errors will appear here
5. In another terminal, run your app:
   ```bash
   npm run android
   # or
   npm run ios
   ```

## Method 2: Verbose Mode

For more detailed output:
```bash
npm start -- --reset-cache --verbose
```

## Method 3: Check Metro Web Interface

Metro also provides a web interface at:
- **http://localhost:8081** (default port)

You can open this in your browser to see:
- Bundle status
- Error messages
- Module graph

## What to Look For

When the error occurs, look for:

1. **Red error messages** - These show the actual error
2. **File paths** - Shows which file is causing the issue
3. **Module numbers** - Like `anonymous@157253:97`
   - The number (157253) is the module ID
   - You can search for this in the Metro output to find the file
4. **Stack traces** - Shows the call chain

## Example Error Output

```
ERROR  TypeError: Cannot read property 'prototype' of undefined
    at anonymous@157253:97
    at loadModuleImplementation@276:13
    ...
```

The `157253` is the module ID. Look for lines like:
```
BUNDLE ./index.js
...
[module 157253] /path/to/problematic/file.js
```

## Tips

- **Clear cache first**: Always use `--reset-cache` when debugging
- **Check the full output**: Scroll up in the terminal to see all errors
- **Look for the first error**: Often the first error is the root cause
- **Check for import errors**: Look for "Cannot find module" or similar

