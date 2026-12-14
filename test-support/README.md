# Optional DOM integration check

This check loads the real HTML and application scripts into LinkeDOM with disposable in-memory storage. It exercises startup, builder duplicates/configuration/save, primary pages, exercise details, set completion/correction, partial save, and schedule entry. It does not open or modify the user's browser data.

From the project root:

```powershell
npm.cmd install --no-save --package-lock=false --ignore-scripts --prefix .tmp-ux-check linkedom
node test-support/dom-smoke.mjs
```

The utility is a temporary test dependency, not an application dependency. The optional script also accepts the absolute path to another installed `linkedom/esm/index.js` as its first argument. Delete only the generated `.tmp-ux-check` folder after running it.

The harness supplies browser API stubs. It cannot verify layout, native form validation, touch dragging, service workers, keyboard, wake locks or alerts. Run `npm.cmd test` for the separate data-preservation/regression suite and review the installed Android build for device behavior.
