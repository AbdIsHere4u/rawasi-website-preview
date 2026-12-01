RAWASI WEBSITE

UPLOAD
Extract this ZIP. Upload its contents to your web host's public website folder.
The file index.html must be at the root of that folder, alongside the CSS,
JavaScript, assets and the other HTML pages. This is a static website and
requires no database or build step to serve.

PREVIEW
Open index.html in a browser. A local web server is recommended for the
most reliable preview. If Python is installed, open a terminal in this
folder and run:

    python -m http.server 8000

Then visit http://localhost:8000. The site includes an animated announcement,
scroll entrances, interactive room and product pages, a customer card deck,
and a WhatsApp enquiry draft. Reduced-motion settings limit animation.

CONTACT AND CONTENT
The business WhatsApp number is blank. WhatsApp will ask the visitor to choose
a recipient. To address messages to Rawasi, set whatsappNumber in
source/contact.json to the international number without +, spaces or
punctuation, then run the build command below.

This concept contains generated furniture images, sample customer notes and
illustrative prices. Confirm product details, prices, availability and business
contact information and replace sample testimonials before using it as a live
shop.

EDIT AND REBUILD
Node.js is required only when editing and rebuilding the generated pages.
From this folder run:

    node source/build.mjs

The files source/build.mjs, source/editorial.mjs, source/pieces.json and the
CSS and JavaScript files contain the site code. Re-upload the generated HTML
and any changed files after rebuilding. Assets include third-party licence
files.
