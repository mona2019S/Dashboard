# Images Folder - Place Logo Here

## Instructions

1. Save your logo image as: `logo.png`
2. Place it in this `images/` folder
3. The file path should be: `images/logo.png`

## Alternative Names Supported

If you prefer a different name, update line 18 in `index.html`:

```html
<!-- Current -->
<img src="images/logo.png" alt="Logo" width="32" height="32" />

<!-- If your file is named differently -->
<img src="images/your-logo-name.png" alt="Logo" width="32" height="32" />
```

## Image Requirements

- **Format**: PNG (recommended) or JPG
- **Size**: 32x32 pixels (or larger, will be scaled)
- **Style**: Square or nearly square ratio
- **Background**: Transparent PNG works best

---

**Note**: The logo has an `onerror` fallback that hides it if the image is not found, so the dashboard will still work without it.
