# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- The sign-in callback page (`/oauth/callback`) has an Open Ari button on Android too, for a
  phone that doesn't open Ari's links by itself. Before, it said to return to Ari, which
  cancelled the sign-in.

- The privacy page lists what Ari can look at on the phone and why (contacts, calendar, texts,
  notifications, location, camera and nearby devices), and covers cloud transcription, paired
  devices, and reports about an answer or a skill. The data deletion page covers those
  reports too.

- A report about an answer or a skill takes a note of up to 2,000 characters, up from 1,000.

- Bug reports from Ari for Linux. A report says which Ari it came from (`platform`:
  `android`, the default, or `linux`); a computer names its system as `device.os` in place
  of an Android version, and its issue goes to ari-desktop (`DESKTOP_REPO`) without the
  battery and permissions lines. Status and withdrawal follow each report to its own
  repository, and the maintainers' list shows a computer's system.

- The sign-in callback page (`/oauth/callback`) passes a computer's sign-in on to Ari for
  Linux through its `dev.heyari.ari` link type, with an "open Ari" link for browsers that
  won't follow it unasked. On Android the App Link still catches the address first.

- `POST /api/bug/<id>/status` tells the app how many people have replied on a report's
  issue, so it can let the tester know. It asks for the report's delete token, as
  withdrawing does, and leaves bots' comments out of the count.

- Bug reports keep and show the device's chip, its CPU features, and which processor
  build the on-device assistant runs
  ([ari-android#32](https://github.com/ari-digital-assistant/ari-android/issues/32)).

### Changed

- Withdrawing a bug report always closes its issue. It used to stay open when anyone had
  replied, though the report it was about is gone. The replies stay readable on the
  closed issue.
- The deploy's dependency audit can accept a named advisory that has no fix yet. It
  accepts picomatch's GHSA-fc5q-39xc-vjpf, which only touches build-time globbing,
  and stops accepting it by itself once a fixed release exists.

### Fixed

- The report link in each bug-report issue (`/reports/<id>`) opens that report instead
  of an error page, and still opens it after signing in
  ([ari-android#35](https://github.com/ari-digital-assistant/ari-android/issues/35)).
