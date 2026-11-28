# Multiple product videos

The product popup supports YouTube and Google Drive video links. Its video buttons
show the optional title and provider. Only the selected video loads in the existing
iframe; changing media or closing the popup clears the previous player. Product
images and existing gallery controls are retained. No autoplay is requested.

Product Studio (Workstation and the QGV3 add-on) now has a Videos table:

1. Select a product and choose Add Video.
2. Paste a HTTPS YouTube or Google Drive file link into Video URL.
3. Optionally enter a title, such as Accretia Preview.
4. Use Move Up / Move Down to reorder, or Remove to delete selected rows.
5. Save locally, check Live Preview, then publish using the existing workflow.

Example schema (illustrative IDs only):

```json
{
  "videos": [
    {"title": "Accretia Preview", "url": "https://www.youtube.com/watch?v=abcdefghijk"},
    {"title": "Cora Preview", "url": "https://drive.google.com/file/d/abcdefghijklmnop/view"}
  ],
  "youtube": "https://www.youtube.com/watch?v=abcdefghijk"
}
```

`videos` is authoritative when it is an array, including an empty array. Without
it, the old `youtube` string or array is read. The editor retains the first YouTube
URL in `youtube` for older consumers. Existing products need no bulk migration.
Duplicate provider/file IDs are collapsed; the first title/order is retained.
Google Drive resourcekey query parameters are preserved.

Drive files must be shared for the intended viewer. For anonymous website visitors,
use Anyone with the link / Viewer if you intend the video to be public. Folder URLs
are not video URLs. Processing availability, access permissions and the embedded
Drive player are controlled by Google. Its controls differ from YouTube. Product
thumbnails are used for Drive gallery previews; no Drive API key is required.

Publish index.html, storepage.js, product-videos.js and product-videos.css together.
This source change does not publish files or change Drive sharing automatically.

Validation: `node --test test-product-videos.cjs` covers URL allowlisting, mixed
sources, titles/order, duplicate removal, legacy fields and Drive resource keys.
Local Chromium checks covered one iframe, source switching and player cleanup,
with external network blocked; real Drive video playback has not been verified.
