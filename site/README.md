# penderconsultinggroup.com

`public/` is the website: four pages, photos, films. `worker.js` answers the form and sends every entry as one email. `wrangler.jsonc` tells Cloudflare how the two belong together.

## Put it live on Cloudflare

1. Buy penderconsultinggroup.com under Domain Registration.
2. Compute, Workers & Pages, Create application, GitHub: pick this repository and set the root directory to `site`. Keep the name `penderconsultinggroup`.
3. In the new Worker under Settings, Domains & Routes, add `penderconsultinggroup.com` and `www.penderconsultinggroup.com`.
4. Compute, Email Service: onboard the domain for Email Sending, then add your own inbox under Destination Addresses and press the link in the email that arrives.
5. Email Routing: a rule that sends jade@penderconsultinggroup.com to the same inbox.
6. In the Worker under Settings, Variables and Secrets, add `TO` with that inbox. It never goes into this repository.
7. Fill in the form once and see the email arrive.

Emails to a verified inbox are free on Cloudflare's free plan. To answer as jade@penderconsultinggroup.com you need a mailbox for the domain, for example Google Workspace.

## Try it on a computer

`npx wrangler dev` in this folder. Emails are written to a file and not sent.
