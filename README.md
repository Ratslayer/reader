# PDF Reader for AI Pages

Open a PDF from the tool or choose **AI Pages** in Android Files. The PDF keeps its original pagination, illustrations, and layout. Tap selectable text for a contextual translation into the language in the toolbar. Tap the same word again to dismiss it. Scroll, pinch to zoom, or enter a page number. The reader keeps the last PDF, remembers each document’s reading position, and caches recent translations.

Requires AI Pages 0.3.1 or newer and a current Android System WebView. The Android file bridge accepts documents up to 64 MiB. Image-only pages display normally and need a selectable OCR text layer for word lookup. Live lookup uses the signed-in AI Pages fast-text profile.

Run `npm ci && npm run build` and serve `dist/` over localhost to preview with a browser file picker. Translation and automatic file reopening use the Android bridge.
