# assets/

This folder is for static assets used by the site (images, icons, etc.).

How to add your logo PNG

1. Save your PNG as `logo.png` and place it in this folder: `assets/logo.png`
2. Recommended size: at least 72x72 px (the site displays it at 36x36 by default). Use square images for best results.
3. Keep file name exactly `logo.png` unless you also update the `src` in `index.html`.

Testing locally

- Open `index.html` in your browser (double-click the file or run a small local server).
- You should see your logo in the upper-left. If the image doesn't appear, check the browser console and ensure the file path is `assets/logo.png`.

Optional: separate assets repo

If you want a separate repository for assets (useful for sharing across sites or hosting via a CDN):

1. Create a new repo (e.g., `ace-assets`) and push your `logo.png` there.
2. Host the file via GitHub Pages or a CDN and update the `<img src="...">` in `index.html` to point to the hosted URL.

Example git commands to add your logo locally:

```bash
# from repository root
mkdir -p assets
cp /path/to/your/logo.png assets/logo.png
git add assets/logo.png assets/README.md
git commit -m "Add site logo and assets README"
git push
```

If you'd like, I can create a small script to validate the image exists and show a fallback UI class when missing. Just tell me how you'd like the fallback handled.
