# Harbourline Admissions — Applicant Record

An interactive front-end mockup of the applicant record for **Harbourline University — Admissions**, a fictional university admissions team. All names, places and data are invented. There is no backend: everything runs on static mock data in `src/data/`, and edits reset on reload.

## The screen

The site opens straight on the applicant record: the full applicant file, with an AI-style **smart summary** beside the offer process and a **Smart Assistant** that answers questions from the record. The record's sections (appointments, course preferences, offers, enrolment, assessment centre, education, scholarships and more) open and close as an accordion, and a new appointment can be booked from the appointments section.

## Stack

Vue 3, TypeScript, Vite, Vue Router (hash history, so deep links work on GitHub Pages).

```sh
npm install
npm run dev     # local dev server
npm run build   # type-check and production build
```

Deployed to GitHub Pages by `.github/workflows/deploy.yml` under `/harbourline-applicant-record/`.
