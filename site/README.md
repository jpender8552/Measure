# penderconsultinggroup.com

`public/` is the website: four pages, photos, films. `worker.js` answers the form and sends every entry as one email. `wrangler.jsonc` tells Cloudflare how the two belong together.

## Put it live on Cloudflare

1. Buy penderconsultinggroup.com under Domain Registration.
2. Compute, Workers & Pages, Create application, GitHub: pick this repository, set the production branch to the branch that holds this folder and the root directory to `site`. Keep the name `penderconsultinggroup`.
3. In the new Worker under Settings, Domains & Routes, add `penderconsultinggroup.com` and `www.penderconsultinggroup.com`.
4. Compute, Email Service: onboard the domain for Email Sending, then add your own inbox under Destination Addresses and press the link in the email that arrives.
5. Email Routing: a rule that sends jade@penderconsultinggroup.com to the same inbox.
6. In the Worker under Settings, Variables and Secrets, add `TO` with that inbox. It never goes into this repository.
7. Fill in the form once for each of the four kinds of visitor and see every email arrive, in the inbox and not in spam.
8. Play one film on an iPhone. `curl -I -H 'Range: bytes=0-1' https://penderconsultinggroup.com/films/wish.mp4` has to answer 206, or iPhones won't play it.

If an email can't be sent, the entry is in the Worker's log (Observability) under `ENTRY NOT SENT`.

Emails to a verified inbox are free on Cloudflare's free plan. To answer as jade@penderconsultinggroup.com you need a mailbox for the domain, for example Google Workspace.

## Try it on a computer

`npx wrangler dev` in this folder. Emails are written to a file and not sent.
