# Paper Town School Bus

A relaxed, illustrated school bus game for young children. Choose one of six neighborhoods on the Adventure Trail home screen, pick up passengers, and deliver them to the front of the school. No time limits. Includes Holiday Land, a minimap, touch and keyboard controls, collectible stickers, free drive, and optional looping music.

## Play

Open index.html in a modern browser, or host the files on GitHub Pages. The game uses only HTML, CSS, JavaScript, and a local audio file. No server, dependencies, or API keys are needed. Stickers and sound preferences are stored locally in each browser. Music starts after interaction if required by the browser.

## Publish free on GitHub Pages

1. Visit https://github.com/new and create a public repository named paper-town-school-bus. Initialize it with a README if desired.
2. Unzip the downloaded game package. In the new repository's Code tab, choose Add file > Upload files (or use the upload link on an empty repository). Upload the extracted files themselves, not the ZIP or an enclosing folder. index.html must be in the repository root. Include README.md to document the game.
3. Add a commit message, e.g. Publish Paper Town School Bus, and commit to the main branch.
4. Open Settings > Pages. Under Build and deployment, choose Deploy from a branch, select main and /(root), then Save.
5. Once the page is published, find the link in Settings > Pages. It will normally look like https://YOUR-USERNAME.github.io/paper-town-school-bus/.

GitHub Pages can take up to 10 minutes to publish changes. A public repository makes the source files publicly viewable. The game does not require players to sign in.

Official guidance:
- https://docs.github.com/en/pages/quickstart
- https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Updating

Upload the updated game files to this same repository, replace the existing files, and commit to main. Your Pages URL stays the same.

## Files

- index.html: game entry point and interface
- home.css: Adventure Trail home screen
- game.js: driving, pickups, completion, settings
- levels.js: all six maps and passenger definitions
- scenery.js: papercraft neighborhoods
- holiday.js: Holiday Land artwork and characters
- paper-town-lofi.wav: original looping background track
