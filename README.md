# Jyotish and palm reader for astro.trivionapps.com

A plain website. No API key, no database, no running cost apart from your hosting.

## Put it online

1. In your hosting panel, create the subdomain **astro.trivionapps.com**. Note the folder it uses.
   If your DNS is managed somewhere else, add the record your hosting company gives you, with the name `astro`.
2. Turn on SSL (HTTPS). The camera works only with HTTPS.
3. Upload everything **inside** the `public` folder into that folder, including the hidden `.htaccess` file.
4. Open https://astro.trivionapps.com

It also works on Netlify and Cloudflare Pages: connect this repository, leave the build command empty, and set the publish folder to `public`.

## Before you share it

Fill in the yellow parts of `public/privacy.html`: date, business name, email and city.

## Good to know

- Visitors' birth details, photos and answers stay in their own browser.
- Palm and face readings work by tapping the drawing that matches. They are in English.
- Other licences are in `public/lib/LICENSES.txt`.
