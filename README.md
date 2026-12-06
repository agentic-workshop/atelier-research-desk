# Research Desk

Research Desk is a mobile-first reference app for one guest and their Dot. It provides a private question queue, a reading experience for structured dossiers and a record of the guest's review.

## Local preview

Run the suite's package preparation step into a separate target directory, then start the generated Research Desk package.

```sh
node reference-apps/tools/prepare.mjs --app research /tmp/continental-reference-desks
cd /tmp/continental-reference-desks/research
npm start -- --port 8714
```

Use the preview URL printed by the local server. The preview uses synthetic fixtures and the shared desk runtime. For authorized hosting and identity configuration, follow the shared instructions in the generated HOSTING.md.

## Guest and Dot workflow

1. The guest saves a question and its constraints. Dot can add an authorized question through the private MCP tool.
2. Dot reads the current version and available discussion, then uses the field dictionary and workflow in [desk.json](public/desk.json) to post a plan, investigate distinct branches in parallel where supported, and publish material progress to the private dossier.
3. Findings cite individual evidence entries. The synthesis records counterarguments, confidence, limitations, follow-ups and any conditions on the proposed answer.
4. The guest leaves a comment, clarifies their question or submits a revision request. Dot can append an attributed reply and update the affected dossier sections.
5. Where separately approved, a supported scheduler can check the desk for new or revising cases using the agreed scope and cadence. The packaged browser creates and edits desk records. The research itself runs through the guest's separately configured Dot workflow.

Swipe the investigation title strip or use its arrow buttons to browse cases. Swipe the dossier body or use the five section controls to change sections. The focused investigation strip supports left and right arrows. The focused section controls support left, right, Home and End.

## Worked evidence

**Shade at the bus stop** is a fictional corridor using real public sources. It demonstrates a draft synthesis, three investigation branches, linked evidence from different perspectives, limitations, follow-ups and a fictional exchange. **The library repair counter** shows a separate investigation before the evidence and synthesis are ready. The app attributes new messages to the actor supplied by the shared runtime.

The app's sample evidence includes a [Phoenix field study](https://doi.org/10.1007/s00484-021-02074-4), the [City of Phoenix shade plan](https://storymaps.arcgis.com/stories/fc03d8a6a86e4f998169205dc8705e56), [EPA vegetation guidance](https://www.epa.gov/heatislands/using-trees-and-vegetation-reduce-heat-islands), [Pittsburgh Regional Transit's design guidelines](https://engage.rideprt.org/busstops/designguidelines) and a [cross-study review](https://doi.org/10.3390/app15126724).
