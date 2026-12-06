# Xiaoshihou · Privacy Policy

> Version: v1.1
> Effective date: 2026-12-06
> Operator: Individual operator (hereinafter "we" or "us")
> Contact email: hello@xiaoshihou.com (for testing; to be replaced before launch)

This Policy explains how Xiaoshihou (the "Site") collects, uses, stores, shares and protects your personal information, and how you can exercise your rights.

We try to say things clearly, without lengthy boilerplate. This Policy is consistent with the Site's actual features; if features change later, we will update it and post a notice on the Site.

## 1. Scope and Personal Information Controller

1.1 This Policy applies to the Site's registration, login, browsing, submissions, supplements, comments, posting, ratings, favorites, profile and image upload features.

1.2 The personal information controller is the Individual operator. Contact: hello@xiaoshihou.com.

1.3 The Site's servers are located outside mainland China (such as Hong Kong or Singapore). We serve overseas Chinese users and may also be accessed by users in mainland China, the European Economic Area, the United Kingdom, North America and other regions.

## 2. Information We Collect

### 2.1 Account and Profile

| Information | Required | Purpose | Public |
| --- | --- | --- | --- |
| Username | Required | Registration, login, display, identifying content authors | Public |
| Password | Required | Login verification; only a salted scrypt hash is stored, never the plaintext | Not public |
| Personal introduction | Optional | Display in the personal center and public profile | Public |
| Avatar | Optional | Display in the personal center, public profile and content attribution; the first character of the username is used if no avatar is uploaded | Public |
| Birthday | Optional | Used only to generate a decade label from the birth year; the specific date is not displayed | Only the decade label is public |
| Registration time | Generated automatically | Account management; display of join time on the public profile | Public (join time) |

The Site currently **does not collect email addresses, phone numbers, ID numbers, real names, home addresses, location, contacts, payment information or biometric information**.

### 2.2 Login and Session Security Information

| Information | Purpose | Notes |
| --- | --- | --- |
| Session token hash | Maintaining login state | Only a SHA-256 hash is stored in the database, never the original token |
| Session expiry time | Session management | 30 days by default |
| IP address | Login security, rate limiting, troubleshooting | Stored in session records; also recorded in access logs, see 2.4; not written into submissions, comments or posts |
| User-Agent | Login security, compatibility troubleshooting | Stored in session records; also recorded in access logs |
| Login time | Session management | Session creation time |

### 2.3 Content You Publish

| Content | Information included | Public |
| --- | --- | --- |
| Entry submission | Name, category, date, summary, main description, aliases, tags, images, author, time, status | Public after approval |
| Entry supplement | Text, up to 6 images, author, time, review status | Public after approval |
| Comment | Text, up to 9 images, author, time | Public once posted |
| Square post | Title, body, up to 9 images, author, time, views, like/favorite/comment counts | Public once posted |
| Rating | 1–10 stars, user ID, time | Only the average score and number of raters are shown, not individual ratings |
| Favorite | Entry/post ID, user ID, time | Not public |
| Like | Post ID, user ID, time | The list of likers is not publicly displayed |
| Report | Reporter ID, target type/ID, reason, details, handling status and time | Not public |
| User feedback | Type, content, optional contact email, user ID, handling status | Not public |
| Inbox message | Recipient, sending administrator, title, body, broadcast flag, read time | Visible only to the recipient |

Images you upload are re-encoded on the server and stripped of metadata such as EXIF/IPTC/XMP (including GPS information). Currently jpg/png/webp are supported, up to 5MB each.

### 2.4 Technical and Log Information

| Information | Purpose | Retention |
| --- | --- | --- |
| Server access logs (IP, time, URL, status code, User-Agent, duration) | Security, troubleshooting, abuse handling | 30 days |
| Application error logs | Troubleshooting, stability | 30 days |
| Database slow query logs | Performance optimization | 14 days |
| Backup logs | Backup success/failure | 90 days |
| Anonymous analytics events (page views, search, filters, share cards, favorites, follows, ratings, submissions, supplements, signups, notification clicks) | Understanding feature use, sources and retention to improve the product | Raw events: 90 days; daily aggregates: long-term |
| Anonymous analytics identifiers (random cookies, or a salted hash of the IP when cookies are missing) | Deduplicating visitors and sessions, rate limiting | Raw IP is not stored; cookie lifetimes are in Section 3 |

We do not record passwords, session tokens, cookies or full request bodies in logs.

Our analytics are **first-party, anonymous and self-hosted**: we do not use third-party analytics scripts or pixels, do not track across sites, do not link events to account identity, and exclude visits by administrators.

### 2.5 Information We Do Not Collect

- We do not collect email addresses, phone numbers, ID numbers, passport numbers or real names during registration or login. The feedback form lets you voluntarily provide a contact email so we can reply.
- We do not collect precise location, contacts, text messages, call records or photo albums (except images you actively upload).
- We do not collect payment information; the Site is a non-profit public-interest site and does not provide payment, tipping, membership, advertising or goods trading.
- We do not integrate third-party advertising, behavioral analytics, pixel tracking, social login or third-party statistics platforms; our analytics are first-party, anonymous and self-hosted, as described in 2.4.
- We do not use external fonts, external scripts or third-party cookies.

### 2.6 Multilingual UI, Regions and Share Cards

| Feature | Information involved | Notes |
| --- | --- | --- |
| Interface language | `xs_locale` Cookie | Records only your choice of `zh-cn` / `zh-tw` / `en`, valid for 1 year, to keep the language preference |
| Region filter | Entry region field | Region is a content attribute (mainland China, Hong Kong, Taiwan, USA, Japan, UK, Korea, Southeast Asia, other); it is not used to infer your location |
| Share card | Public entry information and current page URL | Generated in your browser with Canvas; no image is uploaded to the server; the share link carries UTM parameters for first-party anonymous attribution |

- The root path may automatically choose a language based on `CF-IPCountry` or `Accept-Language`, but we do not store that result unless you manually switch languages.
- Share cards do not read your account information or change the public status of an entry.

## 3. Cookies and Local Storage

### 3.1 Cookie List

| Name | Type | Purpose | Validity | Attributes |
| --- | --- | --- | --- | --- |
| `xs_session` | Strictly necessary | Maintaining the login session | 30 days | HttpOnly, SameSite=Lax, Secure in production, Path=/ |
| `xs_locale` | Preference | Remembering the interface language you manually choose (zh-cn / zh-tw / en) | 1 year | SameSite=Lax, Secure in production, Path=/ |
| `xs_vid` | Analytics (anonymous) | Random anonymous visitor ID used to deduplicate unique visitors | 1 year | HttpOnly, SameSite=Lax, Secure in production, Path=/ |
| `xs_sid` | Analytics (anonymous) | Random anonymous session ID that expires after 30 minutes without events | 30 minutes | HttpOnly, SameSite=Lax, Secure in production, Path=/ |
| `xs_attr` | Analytics (anonymous) | Stores UTM source and external referrer domain for share-return attribution | 30 days | HttpOnly, SameSite=Lax, Secure in production, Path=/ |

### 3.2 Notes

- These are all the cookies on the Site; analytics cookies contain no account, email, raw IP or cross-site identifier.
- The Site does not use `localStorage` or `sessionStorage` to store personal information.
- The login cookie is strictly necessary; the language preference cookie is written only when you manually switch languages, is used solely to remember your choice, and is not used for advertising or analytics. Therefore, no cookie consent pop-up is displayed.
- Analytics cookies are first-party and anonymous, are not used for advertising, do not track across sites, and exclude administrator visits; we disclose them in this Policy.
- If the law in your region requires consent for non-essential cookies, we will obtain your consent and update this Policy before introducing new non-essential tools such as advertising or customer service plugins.
- You can clear or block cookies through your browser settings. Blocking `xs_session` will prevent you from staying logged in; blocking `xs_locale` only disables your saved language choice and returns the Site to automatic detection; blocking analytics cookies only reduces measurement accuracy and does not affect use of the Site.

## 4. How We Use Information

We process information only for the following purposes:

1. **Providing account and login services**: creating accounts, verifying passwords, maintaining sessions and logging out.
2. **Displaying and operating content**: publishing entries, supplements, comments, posts and images; displaying authors, decade labels, levels and public profiles.
3. **Interactive features**: ratings, favorites, likes, comments, view counts, and Square recommendations and sorting.
4. **Content review and community management**: reviewing entries and supplements, and handling violating content, reports and infringement complaints.
5. **Security and anti-abuse**: rate limiting, anti-fraud, anti-brute-force, investigating attacks, and protecting users and the Site.
6. **Troubleshooting and improvement**: error logs, performance monitoring, backup recovery and feature optimization.
7. **Anonymous analytics**: understanding traffic, feature use, sources and retention to improve content and experience; not used for advertising and not linked to account identity.
8. **Legal compliance**: complying with applicable law, responding to requests from competent authorities, handling disputes, and asserting or defending legal claims.

We do not use your personal information for:

- selling, renting or exchanging it with advertisers;
- personalized advertising without consent;
- marketing unrelated to the Site's services;
- automated decision-making based on personal profiling (Square recommendations use only post-level view, like, favorite, comment and time data, not your personal profile).

## 5. Legal Bases for Processing

If your region requires us to state legal bases, we rely on:

- **Performance of a contract**: providing the account, login, submission, comment, posting, favorite and other services you request.
- **Legitimate interests**: safeguarding Site security, preventing abuse, troubleshooting, improving services and handling complaints, provided this does not override your fundamental rights.
- **Consent**: when you choose to fill in your birthday, upload an avatar or publish content, you provide it voluntarily and consent to its public display; where the law requires separate consent, we will obtain it separately.
- **Legal obligations**: complying with law, responding to regulators, handling infringement and retaining necessary records.

## 6. Public Information and Privacy Boundaries

6.1 The following information is publicly displayed:

- username, avatar, personal introduction, decade label, level label and join time;
- approved entries and supplements;
- public comments and Square posts;
- views, likes, favorites, comment counts, average rating and number of raters;
- public submissions and supplements on public user profiles.

6.2 The following information is not publicly displayed:

- passwords or password hashes;
- the specific birthday;
- email addresses and phone numbers (not collected by the Site);
- IP addresses, User-Agents and session tokens;
- favorite lists and individual users' ratings;
- report records (reporter, reported object, reason, description, handling status);
- backend permissions, login records and review records.

6.3 The personal introduction, avatar, images and text you provide may be indexed by search engines, or screenshotted or reposted by other users. Do not include identity documents, home addresses, phone numbers, schools, employers, whereabouts or other sensitive information in public content.

6.4 Your public profile at `/u/[username]` displays your public submissions, approved supplements, level and decade label. You can edit your personal introduction, avatar and birthday in the personal center, and you can close your account yourself at `/me`: after closure you cannot log in, your profile and avatar are cleared, and public content is retained but the author is shown as "Deleted user". You may also email hello@xiaoshihou.com to request deletion of specific content or assistance with account closure.

## 7. How We Share Information

We do not sell your personal information. We share it only in the following situations:

| Recipient | Purpose | Types of information |
| --- | --- | --- |
| Cloud hosting/server providers | Hosting the application and database | Accounts, content, sessions, logs |
| Object storage/CDN providers | Storing and distributing images | Images, image keys |
| Backup services/object storage | Data backup and disaster recovery | Database backups (encrypted) |
| Logging/monitoring services | Stability and security monitoring | Access logs, error logs, metrics |
| Email services | Receiving your inquiries, complaints and closure requests | The content of emails you send |
| Professional advisers (lawyers, accountants) | Legal, tax and compliance advice | Information within the necessary scope |
| Competent authorities/judicial authorities | Cooperating with investigations, handling infringement and protecting safety in accordance with law | Information required by law |

We require service providers to:

- process information only on our instructions;
- take reasonable security measures;
- not use the information for their own marketing;
- delete or return the information at the end of the service;
- where EU/UK data is involved, sign applicable data processing agreements and cross-border transfer clauses (such as SCCs/IDTA).

In the event of a merger, acquisition, reorganization or transfer of assets, your information may be transferred as part of the assets; we will require the recipient to continue to comply with this Policy and will give advance notice.

## 8. Cross-Border Transfers

> **Substantive risk notice**: the Site's servers and database are located outside mainland China (such as Hong Kong or Singapore). If you are located in mainland China, the European Economic Area, the United Kingdom or another country/region with cross-border data rules, your information may be transferred abroad and may be processed by cloud, CDN, backup and monitoring service providers located in other countries and regions.

8.1 Our current main data locations:

- Application and database: Hong Kong or Singapore;
- Images: object storage in Hong Kong/Singapore, possibly distributed through a global CDN;
- Backups: Hong Kong/Singapore or other overseas regions;
- Logs/monitoring: depending on the provider, possibly in Singapore, the United States or the EU.

8.2 Users in mainland China:

- If you access the Site from mainland China, the Site may constitute the provision of products/services to natural persons within mainland China, which may trigger the extraterritorial application of the Personal Information Protection Law.
- If the export of personal information from mainland China is involved, security assessments, standard contracts, certification or other mechanisms may be required, depending on data volume, data types and regulatory interpretation.
- The personal information of minors under the age of 14 is sensitive personal information in mainland China and requires separate consent and protection from a guardian. The Site is not directed at children under the age of 14; if you are in mainland China and under the age of 14, please do not enter your birthday or upload personally identifiable information.

8.3 Users in the European Economic Area/United Kingdom:

- Hong Kong and Singapore are currently not on the EU adequacy list. If your data is transferred from the EEA/UK to the Site, we will adopt applicable cross-border transfer mechanisms (such as the EU Standard Contractual Clauses, SCCs, and the UK IDTA/Addendum) and take supplementary measures.
- If you are in the EEA/UK and the Site provides services to you, an EU/UK representative may need to be appointed; we will assess this before launch.

8.4 We will take reasonable measures to ensure that overseas recipients process information in accordance with this Policy and applicable law. Cross-border transfers involve differences in law and enforcement, and we cannot guarantee a level of protection identical to that in your country.

## 9. Retention Periods

| Data | Retention period |
| --- | --- |
| Account, personal introduction, avatar, birthday | For the life of the account; after closure, the profile and avatar are deleted and the username is replaced with an anonymous placeholder |
| Session records (including IP, UA) | 30 days or until the session expires; deleted after logout |
| Entries, supplements, comments, posts, images | During the public period; after closure, public content is retained and the author is shown as "Deleted user"; after deletion/takedown, handled under the rules below |
| Report records | Retained for no more than 12 months after handling is complete, for review, appeals, abuse prevention and legal needs |
| Soft-deleted content (comments/posts) | Retained in the database for no more than 180 days for review, disputes and restoration; thereafter deleted or anonymized |
| Server access logs | 30 days |
| Application error logs | 30 days |
| Database slow query logs | 14 days |
| Database backups | Up to 6 months (7-day + 4-week + 6-month rotation) |
| Backup logs | 90 days |
| Infringement/illegal content complaint records | 2 years, for repeat infringement and legal defense |
| Administrative action audit (if enabled) | 180 days |
| Raw anonymous analytics events | 90 days, then deleted |
| Daily anonymous analytics aggregates | Long-term, with no account, raw IP or personally identifiable information |
| Analytics cookies `xs_vid` / `xs_sid` / `xs_attr` | 1 year / 30 minutes / 30 days |

When the retention period expires, we will delete or anonymize the information, unless the law requires continued retention or retention is necessary for handling disputes.

## 10. How We Protect Information

10.1 Security measures:

- Passwords use salted scrypt hashing; plaintext is never stored.
- Session tokens are randomly generated; the database stores only SHA-256 hashes.
- Production uses HTTPS; the session cookie is set with HttpOnly, SameSite=Lax and Secure.
- Write operations validate Origin/Host, and SameSite reduces CSRF risk.
- Login, registration, submissions, comments and posting are rate-limited.
- Images are re-encoded and stripped of EXIF/GPS.
- The database is not exposed to the public internet; servers use firewalls, SSH keys and least privilege.
- Backups are encrypted; object storage uses least-privilege keys.
- Administrator accounts use strong passwords; enabling 2FA is recommended (domain, GitHub, cloud accounts).

10.2 Security limitations:

- There is no absolute security on the internet. We cannot guarantee that information will not be accessed, disclosed, altered or deleted without authorization.
- You should safeguard your password, avoid weak passwords, and not reuse it on other sites.
- If you discover a security vulnerability or account anomaly, please notify us at hello@xiaoshihou.com.

10.3 Data breaches:

If personal information is leaked, altered or lost, we will, as required by applicable law, promptly notify affected users and competent authorities, explaining the circumstances of the incident, the possible impact, the measures taken and the protective measures you can take.

## 11. Your Rights

Under applicable law, you may have the following rights:

1. **Right to be informed**: to know how we process your personal information.
2. **Right of access/copy**: to obtain a copy of your account data and content.
3. **Right to rectification**: to correct inaccurate or incomplete profile data.
4. **Right to erasure**: to delete your account, profile or specific content.
5. **Right to restriction/objection**: to request restriction of or object to certain processing.
6. **Right to withdraw consent**: to withdraw consent you previously gave; withdrawal does not affect processing before withdrawal.
7. **Right to data portability**: to obtain the information you provided in a structured, commonly used format.
8. **Right to complain**: to complain to the data protection authority in your region.
9. **Regional rights**: if your region (for example, California in the United States) grants you additional rights such as access, deletion, correction, or opt-out of "sale/sharing", we will comply to the extent applicable. The Site does not sell personal information, nor does it use personal information for cross-context behavioral advertising.

How to exercise them:

- Logged-in users can edit their personal introduction, avatar and birthday in the personal center, or close their account themselves at `/me`.
- For other requests, email hello@xiaoshihou.com stating your username, the request and necessary proof.
- To protect account security, we may require you to verify your identity through your login state or other reasonable means. If we cannot verify, we may be unable to process the request.
- We generally respond within 30 days; complex requests may take longer, and we will explain why.
- Exercising your rights is free of charge, except for manifestly repetitive, malicious or excessive requests.

## 12. Minors

12.1 The Site is not directed at children under the age of 14. We do not knowingly collect personal information from children under the age of 14. If discovered, we will delete the account and related information.

12.2 Users aged 14 or older but under 18 must use the Site with the consent and guidance of a guardian. Guardians may contact us at hello@xiaoshihou.com to request access to, correction of or deletion of a minor's information.

12.3 The Site does not provide private messaging between users, location sharing, voice/video calls or offline transactions; administrators may send one-way inbox messages to users. Minors should not publish contact details, home addresses, schools, identity documents or other sensitive information in public content.

12.4 If you are in mainland China and under the age of 14, your personal information is sensitive personal information and requires separate consent from a guardian. Please do not register or enter your birthday without the consent of your guardian.

## 13. Third-Party Links

The Site may contain links to third-party websites, embedded videos or resource references. Third-party websites have their own privacy policies, which we do not control. After leaving the Site, you should read the third party's privacy policy.

## 14. Policy Updates

14.1 We may update this Policy. Updated versions will be published on the Site with the effective date stated.

14.2 For material changes (such as collecting new sensitive information, changing sharing recipients, or changes to cross-border transfer mechanisms), we will give notice by reasonable means such as a notice on the Site, and obtain consent again where necessary.

14.3 You can view the latest version at any time at `/privacy`.

## 15. Contact Us

- Operator: Individual operator
- Privacy and data requests: hello@xiaoshihou.com
- Infringement complaints: hello@xiaoshihou.com
- General inquiries: hello@xiaoshihou.com

If you object to our processing, you may contact us first; we will reply within a reasonable period. You may also complain to the data protection authority in your region.

## Appendix: Data Inventory (Verified Against Site Features)

| Data field/feature | Source | Purpose | Public | Notes |
| --- | --- | --- | --- | --- |
| Username | Registration form | Login, display, attribution | Yes | Cannot be changed by the user |
| Password hash | Registration/password change | Login verification | No | Salted scrypt |
| Personal introduction | Personal center | Display | Yes | Up to 500 characters |
| Avatar | Upload/crop | Display | Yes | 512×512 |
| Birthday | Personal center | Generating the decade label | Label only | The specific date is not displayed |
| Session token hash | Login | Session | No | SHA-256 |
| Session IP/UA | Login | Security/rate limiting | No | 30 days |
| Entry | Submission | Content display | After review | Includes images |
| Supplement | Submission | Content display | After review | Includes images |
| Comment | Commenting | Content display | Yes | Deletable by the author |
| Square post | Posting | Content display | Yes | Posted first, reviewed later |
| Rating | Rating | Average score | Aggregated | Individual users are not shown |
| Favorite | Favoriting | Personal list | No | Not public |
| Like | Liking | Count | Aggregated | Liker list not public |
| Views | Visits | Sorting/display | Yes | Aggregated |
| Reports | In-site reporting | Content handling | No | Includes status and time |
| Feedback | In-site feedback | Issue handling | No | Optional contact email |
| Inbox messages | Sent by administrators | Notices/communication | Recipient only | Can be marked as read |
| Language preference | Language switcher | Keeping UI language | No | `xs_locale` Cookie, 1 year |
| Share card | Generated client-side | Sharing an entry | Yes | Not uploaded; link carries UTM |
| Access logs | Server | Security/troubleshooting | No | 30 days |
| Backups | Database | Disaster recovery | No | Encrypted, up to 6 months |
