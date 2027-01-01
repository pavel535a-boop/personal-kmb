# personal-kmb

## Offline on iPad

Open the published URL online until «Офлайн готов» appears, then add it to the Home Screen, launch the web app while online and wait for the same status. If the installed app uses a separate storage container, import a fresh JSON backup. Test closing and reopening with the network disabled.

## Publishing updates

Keep the manifest, icons, service worker and the small registration block in index.html. The service worker caches only the public app shell; it never handles or uploads the IndexedDB state or JSON backups. Do not publish personal data. The local HTML can still run directly from disk. For subsequent shell changes, preserve these files and the existing IndexedDB schema; the network-first navigation fetches the latest HTML when connected.
