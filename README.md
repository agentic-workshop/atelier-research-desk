# Research Desk

Research Desk is a mobile-first reference app for one guest and their Dot. It provides a private question queue, a reading experience for structured dossiers and a record of the guest's review.

## Commissioned use

Guests and their Dots may use and adapt this reference to build their own private ChatGPT Site. This statement does not grant an additional open-source license.

## Fit the mobile surface

Every themed build must use the chosen surface's original bundled Atelier WebP as the working mobile background. The primary swatch supplies the image by default. Use `--surface` for a surface override. Palette and surface can differ. This example keeps palette 02 and uses the original artwork from surface 03.

```sh
npm run fit -- --base 27 --palette 02 --surface 03
npm start
```

On a phone-width screen with synthetic content, confirm the actual artwork stays visible below the toolbar as you scroll. Scroll through the inquiry queue and open a dossier. Check that question titles, evidence and dossier navigation stay readable. Keep the reviewed focal crop and readability scrim. Check the fitted palette when the image fails and system colours in forced-colors mode. [Shared fit and hosting instructions](HOSTING.md#use-this-starter-for-an-atelier-fitting)

## Run locally

Clone the independent starter repository at a reviewed revision and use Node.js 22.13 or later. From the clone root:

```sh
npm start -- --port 8714
```

The preview runs on loopback, uses synthetic fixtures, and stores local data in `.data/desk.sqlite`. Open the printed URL, add a sample item, refresh, then restart the server and confirm the item persists. In another terminal, run `npm run build`. The build creates a Worker and D1 migration in `dist/`; it does not deploy or establish authentication. No external packages are required.


For owner-private deployment, review [HOSTING.md](HOSTING.md) in the standalone package and verify authentication, persistence, Dot access and phone installation on the actual service and devices. Public source does not make an owner's Site or data public. Continue development in Codex Cloud by connecting the independent repository and using the same clone-root commands; review changes and deployment permissions before release.

## Guest and Dot workflow

1. The guest saves a question and its constraints. Dot can add an authorized question through the private MCP tool.
2. Dot reads the current version and available discussion, then uses the field dictionary and workflow in [desk.json](public/desk.json) to post a plan, investigate distinct branches in parallel where supported, and publish material progress to the private dossier.
3. Findings cite individual evidence entries. The synthesis records counterarguments, confidence, limitations, follow-ups and any conditions on the proposed answer.
4. The guest leaves a comment, clarifies their question or submits a revision request. Dot can append an attributed reply and update the affected dossier sections.
5. Where separately approved, a supported scheduler can check the desk for new or revising cases using the agreed scope and cadence. The packaged browser creates and edits desk records. The research itself runs through the guest's separately configured Dot workflow.

Inbox shows unread investigations and History shows all investigations. Open a dossier and use **Mark as read** to move it out of Inbox. From History, use **Mark as unread** to return it to Inbox. Opening a dossier and updating its research stage leave its read status as set. New and existing investigations without a saved read flag start unread.

Swipe the investigation title strip or use its arrow buttons to browse cases. Swipe the dossier body or use the five section controls to change sections. The focused investigation strip supports left and right arrows. The focused section controls support left, right, Home and End.

## Worked evidence

**Shade at the bus stop** is a fictional corridor using real public sources. It demonstrates a draft synthesis, three investigation branches, linked evidence from different perspectives, limitations, follow-ups and a fictional exchange. **The library repair counter** shows a separate investigation before the evidence and synthesis are ready. The app attributes new messages to the actor supplied by the shared runtime.

The app's sample evidence includes a [Phoenix field study](https://doi.org/10.1007/s00484-021-02074-4), the [City of Phoenix shade plan](https://storymaps.arcgis.com/stories/fc03d8a6a86e4f998169205dc8705e56), [EPA vegetation guidance](https://www.epa.gov/heatislands/using-trees-and-vegetation-reduce-heat-islands), [Pittsburgh Regional Transit's design guidelines](https://engage.rideprt.org/busstops/designguidelines) and a [cross-study review](https://doi.org/10.3390/app15126724).
