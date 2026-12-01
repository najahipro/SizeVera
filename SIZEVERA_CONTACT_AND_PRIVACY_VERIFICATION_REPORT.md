# SizeVera Contact and Privacy Verification Report

**Verification date:** November 29, 2026  
**Scope:** Public contact email, Formspree integration, and contact-related privacy/cookie disclosures.

## Status summary

| Area | Status | Result |
|---|---|---|
| Official public email | **PASS** | Public contact links use `contact@sizevera.com` with `mailto:` links. |
| Contact form provider response | **PASS** | One controlled test submission returned HTTP 200 and Formspree JSON `{ "ok": true }`. |
| Inbox receipt for this controlled test | **NOT VERIFIED** | The project owner must check the destination mailbox separately. |
| Subject and Reply-To fields | **PASS** | Payload contains `subject`, `_subject`, and `_replyto`. |
| Contact form validation and failure handling | **PASS** | Browser checks covered required fields, email format, length limit, loading, failure messages, duplicate prevention, and preserved input. |
| Cookie/storage behavior | **PASS, LIMITED TO TESTED BROWSER** | No cookie or local/session storage change was observed during the controlled submission. |
| Internal links in checked pages | **PASS** | 42 distinct internal paths returned successful HTTP responses. |
| Automated tests | **PASS** | 182 tests across 27 test files passed. |
| Production build | **PASS** | Astro check reported 0 errors and 0 warnings; 54 pages built. |
| Owner/provider configuration review | **PARTIAL** | No access to Formspree account settings, Cloudflare dashboard, destination mailbox, or mailbox retention settings. |

## Modified files

- `src/components/layout/Footer.astro`
- `src/pages/about.astro`
- `src/pages/contact.astro`
- `src/pages/privacy.astro`
- `src/pages/terms.astro`
- `src/pages/cookies.astro`
- `src/pages/security.astro`
- `src/pages/editorial-policy.astro`
- `SIZEVERA_CONTACT_AND_PRIVACY_VERIFICATION_REPORT.md` (this report)

No measurement tool, calculation engine, calibration system, global stylesheet, DNS configuration, or dependency manifest was changed for this task.

The worktree already contained unrelated source and generated `dist/` changes before this task. Those existing changes were preserved. The production build regenerated build output; generated files are not included in the scoped source-file list above.

## Previous issues identified

- The public pages did not consistently publish an official contact email.
- Form payload carried a `subject` field, but did not explicitly set Formspree's `_subject` notification field.
- Contact-form privacy disclosures did not explain how form messages reached the operator or how Cloudflare Email Routing fits into inbound delivery.
- Cookie disclosure mentioned no form-added local storage, but did not describe the external submission request, honeypot, or distinction between a request and browser storage.
- The form previously treated any HTTP success as success without verifying Formspree's JSON `ok` response.

## Corrections implemented

- Added the official `contact@sizevera.com` address as a `mailto:` link to Contact Us, About Us, Privacy Policy, Terms & Conditions, Cookie Policy, Security, Methodology & Accuracy Policy, and both footer variants.
- Kept the existing Formspree endpoint `https://formspree.io/f/xvkanjpo`.
- Preserved `name`, `email`, `subject`, and `message` in the form payload. The `email` field is also sent as `_replyto`; selected subject is also sent as `_subject`.
- Kept the current hidden honeypot (`_gotcha`). No CAPTCHA or additional spam service was introduced.
- Success now requires both an HTTP-success response and Formspree JSON containing `ok: true`. HTTP failure, network failure, malformed provider response, and unconfirmed provider response show separate clear messages and retain entered information.
- Updated privacy disclosures to identify form data, processing purpose, Formspree, incoming Cloudflare Email Routing, and the official privacy request address. Retention periods were not invented.
- Updated the Cookie Policy to distinguish the contact POST from cookies and browser storage and to identify the honeypot. No consent banner, analytics, tracking script, or new dependency was added.
- Updated relevant policy revision dates to November 29, 2026.

## Contact form field verification

One controlled, non-sensitive submission was sent to the configured endpoint from the local contact page:

- Provider response: **HTTP 200**, JSON contained `ok: true`.
- UI: success message displayed only after the provider response; page remained at `/contact`.
- Request count: one.
- Payload checks: `name`, `email`, `subject`, `_subject`, `_replyto`, and `message` were present and held the submitted test values.
- Form reset: **PASS** after confirmed success.
- Inbox receipt of this new controlled test: **NOT VERIFIED**; check the destination mailbox separately.

Additional browser checks:

- Required email, subject, and message fields are rejected when empty.
- Malformed email is rejected.
- Message is limited to 2,000 characters; the counter showed `2000 / 2000` at its HTML maximum.
- Submit button disabled while submission was pending.
- A second submit while pending did not cause an additional request in the controlled browser check.
- HTTP 422, provider response without `ok: true`, and simulated network failure produced errors and retained the entered fields.
- The email was included as `_replyto`; the selected subject was included as both `subject` and `_subject`.
- Labels exist for all visible fields; keyboard tab order reached each field and the submit control and skipped the honeypot. Status uses `role="status"` and `aria-live="polite"`.

## Professional email consistency

**PASS:** Source and public content search found only `contact@sizevera.com` as a published email, with all email anchors using `mailto:contact@sizevera.com`. No private destination mailbox address was found in the inspected source or public assets.

## Privacy Policy changes

**PASS:** The policy now describes the submitted name (optional), email address, subject, message, reply-to, honeypot, response purpose, Formspree processing, and technical information Formspree says it may collect.

It explains that Formspree sends an email notification to `contact@sizevera.com` and that Cloudflare Email Routing forwards inbound mail for that address to the verified destination mailbox. It clarifies that Email Routing is not an outgoing mailbox.

**Retention limitation:** Formspree's published policy states that it may collect and store personal information and describes deletion requests, but no form-specific retention period was verified in the account. No Email Routing-specific period or destination-mailbox retention setting was verified. The policy directs readers to provider disclosures rather than asserting an unsupported period.

## Cookie Policy findings

**PASS, LIMITED TO TESTED BROWSER:** The form uses a direct `fetch` POST to Formspree on submission, not an embedded provider script. The page has a hidden honeypot and no CAPTCHA markup or CAPTCHA integration. The controlled submission did not change `document.cookie`, localStorage keys, or sessionStorage keys.

The form integration introduces an external request to Formspree when the user submits; it does not add a SizeVera browser-storage key or tracking script. The contact-flow test did not observe a browser storage change. Provider-side handling outside this page, including any endpoint-level processing, remains subject to Formspree's policy and was not independently audited.

Existing site fonts load from Google Fonts; this is separate from the contact form. No Google Analytics or AdSense was installed.

## Third-party services and official references

- **Formspree:** receives contact submissions and sends email notifications. [Formspree Privacy Policy](https://formspree.io/legal/privacy-policy/); [Formspree JavaScript/AJAX submission documentation](https://help.formspree.io/articles/building-your-form/submit-forms-with-javascript-ajax/).
- **Cloudflare Email Routing:** handles incoming mail addressed to `contact@sizevera.com` and forwards it to the verified destination address. [Email Routing rules documentation](https://developers.cloudflare.com/email-service/configuration/email-routing-addresses/); [Cloudflare Privacy Policy](https://www.cloudflare.com/privacypolicy/).
- **Google Fonts:** existing Inter font request; not part of form submission.

No private mailbox destination, credential, or provider secret was added to source, markup, metadata, or structured data.

## Automated and production checks

- `npm test`: **PASS** — 27 test files, 182 tests passed.
- `npm run build`: **PASS** — Astro check reported 0 errors and 0 warnings; production build completed with 54 pages.
- `git diff --check` on scoped source files: **PASS**.

## Browser verification

Seven pages were checked at a 375 CSS-pixel viewport: `/about`, `/contact`, `/privacy`, `/terms`, `/cookies`, `/security`, and `/editorial-policy`.

- Page title, description, canonical URL, and one main page heading present: **PASS**.
- Mobile horizontal overflow: **none observed**.
- Light and dark themes rendered; Golden Hour body colors remained consistent: **PASS**.
- 42 distinct internal links from these pages returned successful responses: **PASS**.
- Contact field labels, keyboard navigation, status semantics, validation, and failure retention: **PASS**.
- No uncaught page runtime errors were observed in the checks.

External websites are not exhaustively link-tested. Some provider pages may block automated retrieval; links are to official provider domains.

## Remaining limitations and manual verification

- **Manual mailbox check REQUIRED:** confirm the controlled test notification arrived at the verified destination mailbox and inspect the received subject and Reply-To headers. The browser test verifies provider acceptance and payload, not mailbox delivery.
- **Formspree account review NOT VERIFIED:** verify the endpoint's configured notification recipient, notification template, any account-level spam filtering, and retention/deletion settings in Formspree's dashboard.
- **Cloudflare dashboard review NOT VERIFIED:** confirm the production routing rule and current provider settings in the Cloudflare dashboard. No DNS or routing configuration was changed.
- **Provider cookies beyond observed browser behavior NOT VERIFIED:** no cookie/storage change occurred in the controlled browser session, but this is not a general audit of provider-side processing or all browsers.
- **Destination mailbox retention NOT VERIFIED:** governed by its provider settings, which were not available for inspection.
- **Real-world security controls NOT audited:** no credentials, provider dashboard, server-side logs, or penetration/security tests were available or performed.
