# Data Lineage Visualization

An interactive data lineage graph built with React and React Flow. Visualize data pipelines, node relationships, and metadata in a draggable, searchable flow diagram.

## Running locally

```bash
npm install
npm start
```

Opens at [http://localhost:3000](http://localhost:3000).

## Building for production

```bash
npm run build
```

Outputs to the `build/` folder. Serve it with any static file server:

```bash
npx serve -s build
```

---

## Embedding in another HTML page

The widget exposes a global `LineageWidget` API so it can be mounted inside any `<div>` on an existing page.

### 1. Build the project

```bash
npm run build
```

Host the entire `build/` folder on a static server (or copy it to your project). Note the exact filenames inside `build/static/js/` and `build/static/css/` — they include content hashes that change on each build.

### 2. Add to your HTML

```html
<!DOCTYPE html>
<html>
<head>
  <!-- Include the stylesheet -->
  <link rel="stylesheet" href="/lineage/static/css/main.<hash>.css">
</head>
<body>

  <!-- Container — must have an explicit height -->
  <div id="lineage" style="width: 100%; height: 600px;"></div>

  <!-- Load the JS bundles (after the container div) -->
  <script src="/lineage/static/js/453.<hash>.chunk.js"></script>
  <script src="/lineage/static/js/main.<hash>.js"></script>

  <!-- Mount the widget -->
  <script>
    LineageWidget.mount('lineage');
  </script>

</body>
</html>
```

Replace `/lineage/` with the URL path where you're serving the `build/` folder, and replace `<hash>` with the actual hash values from your build output.

### 3. API

| Method | Description |
|--------|-------------|
| `LineageWidget.mount(id)` | Mount the widget into the element with the given ID |
| `LineageWidget.unmount(id)` | Unmount and clean up a previously mounted widget |

You can pass either a string ID or a DOM element reference:

```js
// By ID
LineageWidget.mount('lineage');

// By element reference
const el = document.querySelector('.lineage-container');
LineageWidget.mount(el);

// Unmount later
LineageWidget.unmount('lineage');
```

### Notes

- The container `<div>` must have an explicit height. React Flow requires a sized parent to render correctly.
- Multiple instances can be embedded on the same page using different container IDs.
- JS filenames contain content hashes — check `build/static/js/` for the correct names after each build.

---

## Available scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start development server at localhost:3000 |
| `npm run build` | Create optimized production build |
| `npm test` | Run tests in interactive watch mode |
