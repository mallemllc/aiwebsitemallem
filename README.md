# Mallem LLC website

The English and Spanish site is a standalone static project. Its production domain is `mallemreseau.com`. Node.js builds the site and runs tests. Visitors only need a browser.

## Local preview

Use Node.js 22. The project has no third-party package dependencies.

```sh
npm run build
npm start
```

Open [the local website](http://127.0.0.1:8080/). Press Ctrl+C to stop the server. The build recreates `dist/` and runs all checks. To rerun checks against an existing build, use `npm test`.

## GitHub and Cloudflare Pages

The GitHub repository is [mallemllc/aiwebsitemallem](https://github.com/mallemllc/aiwebsitemallem). Keep this README, `package.json`, `public/` and `source/` at the repository root. Connect that repository to a separate Pages project. The old deployment can stay online while the new address is tested.

| Pages setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Root directory | Repository root |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node version | 22 |

Test the assigned preview URL before moving the domain. Save the current project settings and last working deployment privately. Check the English and Spanish homepages, industry demos, sample CSV, contact draft, `/home` redirect and missing-page behavior. Confirm both the apex domain and the intended behavior of `www` when moving the site. Preserve the domain’s email and verification records. Retain the previous deployment and its domain settings for rollback.

The contact workflow opens a draft addressed to `support@mallemreseau.com`. The visitor sends the message in their email app. No email service credentials or API keys are needed. Test delivery separately with the business mailbox before advertising automatic form submission.

See Cloudflare’s [GitHub integration](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/), [build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/) and [custom domain](https://developers.cloudflare.com/pages/configuration/custom-domains/) guides.

## Editing the site

Use `source/content.mjs` for company copy, `source/services.mjs` for the service pages, `source/industries.mjs` for solutions and cited examples, and `source/demos.mjs` for interactive scenarios. Keep the stable keys aligned across languages. The shared templates are in `render.mjs`. Edit styles, scripts and visual assets under `public/assets/`. The build copies `public/` into `dist/` before generating the pages and sitemap. Direct edits in `dist/` are lost on the next build.

## Site overview

Open `dist/index.html` to review the English page and `dist/es/index.html` to review Spanish. The homepage presents Mallem LLC as an enterprise IT and AI consulting firm. The Solutions section presents seven sectors. Six use publicly documented industry examples. Federal describes Linux operations and automation experience without naming a client. Its separate AI pilot uses fictional maintenance records. Each external example links to a published account. The Life Sciences example links to Informatica’s customer story. The proposed pilot plans and measures are separate from the external examples. The industry images are generated illustrations and do not show the named companies, their staff or their facilities.

The Services section explains what Mallem can deliver. Its three service areas are data management, application integration, and AI and process automation. The automation page offers a pilot that compares accuracy, handling time and corrections. The homepage simulation shows how a person can review a suggested change to a shipping address. It uses fixed sample text, runs entirely in the browser and never calls a model or updates a customer record. Each service page includes an illustrative example, deliverables and an inquiry prompt. The pages use local assets and do not require a framework or installation. The web address and search metadata target https://mallemreseau.com/.

## Interactive demos

Open `dist/demos/index.html` for English and `dist/es/demos/index.html` for Spanish, or choose **Demos** in the navigation. The seven solution pages each include a working demo at the #demo anchor, three fictional scenarios, a reset button and an explanation of the method. JavaScript must be enabled. There is no sign-in or API key for a demo. Do not use real personal, medical, financial or customer information.

| Industry | Try it | How it works |
| --- | --- | --- |
| Life sciences | Load a sample CSV, review suggested terms, descriptions and quality rules, and download a draft catalog entry. | A local classifier matches technical field names to a small bilingual glossary. Quality checks stay separate from stewardship decisions. |
| Healthcare | Exclude a line and review the visit note. | A text classifier groups exact excerpts by topic. Line numbers identify the original source. |
| Financial services | Compare the quarterly review with the sample that has no commitments. | A classifier and rules suggest tasks and dates. The email preview includes only checked lines. |
| Retail | Load the conflicting backpack capacities. | A category classifier and field checks highlight missing or conflicting attributes. |
| Manufacturing | Insert B1 on the plate and inspect again. | A nearest-neighbor classifier compares pixel brightness with 40 synthetic samples. |
| Logistics | Try the sample in which delivery precedes pickup. | A classifier suggests handling and field checks flag gaps or conflicting dates. |
| Federal | Try a failed RPM installation, missing results or a complete Linux release report. | A local classifier groups results for BMC automation, RPM packaging, SELinux policy, Linux OS administration and DevOps. Rules flag gaps or conflicts for human review. No server or pipeline is accessed. |

These small examples illustrate a workflow. They have a limited vocabulary and training set and can miss or misclassify inputs. They do not call a hosted generative AI service or make operational decisions. The demos run locally and keep input separate from the contact form. The Life Sciences file picker reads a sample CSV in the browser tab. No demo transmits sample rows, stores data on a server, sends emails or connects to external business systems. Use human review and domain-specific evaluation before considering any production deployment. The named organizations on the solution pages are external examples. These are independent Mallem prototypes.

Edit the translated demo scenarios and markup in `source/demos.mjs`, the models and field checks in `public/assets/demo-core.js`, the controls and result labels in `public/assets/demo-ui.js` and layout in `public/assets/demos.css`. Update `check-demos.mjs` when changing expected results.

## Life sciences walkthrough

Open `dist/solutions/life-sciences/index.html#demo` or `dist/es/soluciones/ciencias-de-la-vida/index.html#demo`. This is an independent simulation of an Informatica IDMC workflow. The source grid stands in for the output of a Metadata Command Center (MCC) scan. The glossary review illustrates stewardship in Cloud Data Governance and Catalog (CDGC). No tenant, client data, credentials or external AI service is used.

### Try a CSV

1. Select **Download sample CSV** and then **Upload CSV**, or drop the downloaded file in the upload area. Use only fictional data and fictitious headers. Keep any confidential or identifying information out of the demo.
2. The example has six visits and six fields. Review the suggested terms and descriptions. Of 36 values, 34 pass. The date in row 2 is invalid and the country code in row 4 is missing. Repeated participants can have multiple visits. Select **Unique** for subject_id to see how that assumption flags both repeated values, then clear it.
3. Choose **Edit sample data**. Change the date to 2026-02-28 and the missing country code to CA. Select **Scan and enrich** to see all 36 values pass.
4. Edit any business term, description, format, required flag or uniqueness rule. Changed fields go back to Pending for individual review. **Accept suggestions** only accepts unchanged glossary matches. Review unfamiliar fields individually. Choose **Preview catalog** and **Download draft** to export the decisions, accepted metadata, checks and issue row numbers as JSON. No source rows or filename are exported. Headers and any text you enter as a term or description will be in an accepted entry.
5. **Remove file**, **Reset**, selecting a sample or reloading the page clears the imported data from the demo. Changing files starts a new review.

A UTF-8 CSV can contain just headers for suggestions without test results. The limits are 1 MB (1,000,000 bytes), 50 columns, 1,000 data rows, 120 characters per unique nonempty header and 4,096 per cell. Comma, semicolon and tab separators, escaped quotes and quoted multiline values are supported. The editable grid displays eight data rows per page. Checks cover all pages.

The local classifier matches normalized column names and common abbreviations to a small bilingual glossary with prepared descriptions. Unrecognized fields receive a provisional name and a prompt to confirm their meaning. Data quality suggestions use the matched concept and observed formats, missing values and distinct counts. Uniqueness is suggested only for likely identifiers with at least three distinct nonblank values and no repeats. Format checks describe the expected shape. A two-letter check, for example, does not verify that a country code exists. Optional blanks pass. Each cell contributes once to the score even if more than one rule would fail. Review all assumptions before reuse.

The import and suggestion logic is in `public/assets/csv-review.js`. The fictional sample is `public/assets/life-sciences-sample.csv`. Regression tests in `check-csv.mjs` run through `check.mjs`.

### Try the built-in samples

1. Choose Study sites and select Scan and enrich. Review the suggestions and the 14 of 16 passing values. Hold one field, accept the others and preview the catalog. Both data quality issues remain open.
2. Return to the source. Try 2026-02-28 for the activation date in row 2 and FR for the country in row 3. Rerun the checks. All 16 values should pass. Renaming a column resets that column’s mapping. Changing a value preserves the decision.
3. Choose Study registry. The first column has a duplicate key. STATE has no confident match. Choose Study status manually and accept the term. Correct one duplicate to ST-203 and rerun the checks.
4. Product master starts with clean data. Change the steward and preview the catalog. The optional JSON download includes column names, decisions, accepted terms and definitions, and rule results. It excludes the source rows. It is a demo draft, not an IDMC import format.

The demo’s sample code lists, key formats and date rules are illustrative. It counts each source cell once, flags all rows sharing a duplicate primary key, and only applies basic checks to unmapped fields. The classifier compares technical names with labeled examples using TF-IDF and cosine similarity. Its suggestions require human review. The model and interface are in `public/assets/governance.js` and `public/assets/governance.css`. The shared classifier is in `public/assets/demo-core.js`.

- [Informatica CDGC onboarding](https://success.informatica.com/cdgc-platform-onboarding.html)
- [Informatica catalog source capabilities](https://docs.informatica.com/data-governance-and-quality-cloud/metadata-command-center/current-version/mysql-sources/introduction-to-mysql-catalog-sources.html)
- [Informatica customer story on Dr. Reddy’s](https://www.informatica.com/customer-success-stories/dr-reddys-success-story.html)
