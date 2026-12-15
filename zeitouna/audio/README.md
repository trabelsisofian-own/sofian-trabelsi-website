# Zeitouna recorded audio (optional)

If a file `manifest.json` exists in this folder, the platform plays the recorded
file for any text listed in it, before falling back to the browser's voice.

    { "سَ": "sa.mp3", "سَ – صَ": "sa-sad.mp3" }

Keys are the exact Arabic text of the listen button (with vowel marks); values are
file names in this folder. Parts split by – — ، are looked up one by one too.
