# Campaign site: setup (about 10 minutes, works from a phone)

Repo: abababala/Campaign-site, branch main. Everything is already pointed at it in config.yml.

## 1. Upload
Unzip the file. In your repo tap "uploading an existing file", select ALL the files (index.html, admin.html, app.js, style.css, config.yml, settings.json, news.json, events.json, README.md), then Commit changes. All files sit at the top level on purpose, so no folders are needed.

## 2. Turn on the site
Repo Settings, then Pages. Source: Deploy from a branch. Branch: main, folder: / (root). Save. After a minute or two the site is at:
https://abababala.github.io/Campaign-site/

## 3. Get a token for the admin
GitHub profile photo, Settings, Developer settings, Personal access tokens, Fine-grained tokens, Generate new token.
- Repository access: Only select repositories, then Campaign-site
- Permissions: Contents = Read and write
Copy the token and keep it private. Anyone who has it can change your site.

## 4. Log in
Open https://abababala.github.io/Campaign-site/admin.html , choose Sign in with token, paste it.

## How editing works
- "Settings and content" holds everything: look, hero, sections (reorder, on/off, per-section colors and photos), forms, donations, footer. News and Events are separate screens.
- Saving commits to GitHub. The live site updates in 1 to 3 minutes. Refresh to see it.
- Open the site with ?preview=1 on the end to see it while Coming soon mode is on.
- Uploaded photos go to assets/uploads. Use photos under about 500 KB for fast phones.

## Things to know
- Forms need an endpoint. Formspree (formspree.io) is the easiest: make a form, paste its URL in the form's Endpoint field, set Send as = json. Test before launch.
- Countdown and event dates must look like 2027-03-01T08:00:00+01:00 (the +01:00 is Nigerian time). The date in the starter files is a placeholder.
- Share previews (the image and text WhatsApp or X show when the link is pasted) are NOT editable in the admin. Those apps do not run JavaScript. Edit the og: lines at the top of index.html instead.
- Fonts come from Google Fonts. The admin lists a few; to add another, add its exact name to the lists in config.yml.
- Check that your donation details and campaign wording meet the rules that apply to your candidate before going public.
 
