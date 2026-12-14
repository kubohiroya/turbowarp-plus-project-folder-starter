# TurboWarp Plus Project Folder Starter

English | [日本語](README.ja.md)

Create an sb3-toolchain project folder and a Git repository for development from a Scratch URL or an SB3 file. One repository holds one project, expanded at the repository root, with GitHub Actions that check, release and import from Scratch, plus issue and pull request forms. Open and edit the resulting project folder with [TurboWarp Plus Editor](https://kubohiroya.github.io/turbowarp-plus-editor/).

How to work after the move (issue → branch → edit → commit → push → pull request → merge → release) is explained in the Plus Editor feature guide, [Developing a project on GitHub](https://kubohiroya.github.io/turbowarp-plus-editor/features/github/) (Japanese).

## Overview

```text
Scratch project ──init──▶ local Git repository ──publish──▶ GitHub ──▶ develop in Plus Editor
 (URL or .sb3)            project folder at the root        (private by default)
                          README, Actions, forms
```

| Step | What you do | What you use |
| --- | --- | --- |
| 1 | Decide which project to move and have its URL or .sb3 file ready | Scratch |
| 2 | Make the local repository (`init`) | This tool |
| 3 | Check what you got | The file list and the README |
| 4 | Create the repository on GitHub and push it (`publish`) | This tool and GitHub CLI |
| 5 | Open the project folder in Plus Editor | Chrome or Edge |
| 6 | Decide what happens on Scratch | Scratch and Actions |

## Requirements

- A GitHub account
- Node.js 24 or later, from [nodejs.org](https://nodejs.org/) (comes with `npx`)
- Git, from [git-scm.com](https://git-scm.com/), with `user.name` and `user.email` set. For a public repository, your GitHub `noreply` address keeps your real address private.

  ```bash
  git config --global user.name "Your Name"
  git config --global user.email "you@example.com"
  ```

- GitHub CLI (`gh`), from [cli.github.com](https://cli.github.com/), signed in once with `gh auth login`
- Chrome or Edge: Plus Editor needs File System Access to read and write the project folder
- Optional: [GitHub Desktop](https://desktop.github.com/) for push and pull, which the web version of Plus Editor leaves to other tools

## 1. Pick the project

- **Shared on Scratch**: use the project page URL, such as `https://scratch.mit.edu/projects/123456789/`. The tool downloads the project and every costume and sound, checking each file against its MD5.
- **Not shared**: open it in the Scratch editor, choose File → Save to your computer, and use the `.sb3` file. Nobody, this tool included, can download an unshared project.
- **Saved from TurboWarp**: use the `.sb3` as is.

Projects shared on Scratch are licensed under [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). The generated README credits the original project and author; keep that credit when the project is not yours.

## 2. Make the local repository (init)

```bash
npx @kubohiroya/turbowarp-plus-project-folder-starter@0.4.6 init https://scratch.mit.edu/projects/123456789/ --lang en
npx @kubohiroya/turbowarp-plus-project-folder-starter@0.4.6 init ~/Downloads/cat-adventure.sb3 --dir cat-adventure --lang en
```

This creates a Git repository in a folder named after the project (`scratch-<id>` when the title has no Latin letters) and makes the first commit. Only the download from Scratch touches the network; nothing is sent to GitHub yet.

| Option | Meaning | Default |
| --- | --- | --- |
| `--dir <folder>` | Repository folder; must be empty or missing | From the title |
| `--title <title>` | README title | Scratch title or file name |
| `--lang ja\|en` | Language of the README and the forms | `ja` |
| `--no-commit` | Stage the files without committing | — |

If Git has no name and email configured, `init` stops with the files staged and prints the command to continue.

## 3. What you get

| Path | Contents |
| --- | --- |
| `README.md` | Description, instructions and notes from Scratch (quoted), how to play, how to work |
| `scratch-project.json` | The Scratch project it came from |
| `project.source.json`, `sb3-source.json`, `embedded-extensions.json`, `assets/`, `extensions/` | The project itself: the repository root is the sb3-toolchain v1 project folder |
| `.github/workflows/check.yml` | Validates the project on every push and pull request and uploads an SB3 to try |
| `.github/workflows/release.yml` | Attaches the SB3 and its SHA-256 to every published release |
| `.github/workflows/scratch-import.yml` | Brings the latest shared version from Scratch in as a pull request |
| `.github/ISSUE_TEMPLATE/`, `.github/pull_request_template.md` | Bug and idea forms, and a pull request checklist |
| `AGENTS.md`, `CLAUDE.md` | Working rules for coding agents such as Codex and Claude Code: share the folder with the Editor, check before committing, and leave merges and releases to a person |

```text
cat-adventure/
├── README.md                 Description, how to play, how to work
├── scratch-project.json      The Scratch project it came from
├── project.source.json       Blocks, variables and sprite settings (formatted JSON)
├── assets/                   Costumes, backdrops and sounds
├── extensions/               Embedded extensions (if any)
├── sb3-source.json           The project folder format and the order used when packing an SB3
├── embedded-extensions.json  The list of embedded extensions
├── .github/
│   ├── workflows/check.yml          Checks every push and pull request and builds an SB3 to try
│   ├── workflows/release.yml        Attaches the SB3 and its SHA-256 when a release is made
│   ├── workflows/scratch-import.yml Brings the latest Scratch version in as a pull request
│   ├── ISSUE_TEMPLATE/              Forms for bugs and for ideas and improvements
│   └── pull_request_template.md
├── AGENTS.md                 Working rules for coding agents
├── CLAUDE.md                 Makes Claude Code read AGENTS.md
├── .gitignore                Keeps generated files such as SB3 out
└── .gitattributes            Normalises line endings and treats images and sounds as binary
```

The repository folder is the project folder. None of the project file names collide with README, LICENSE, `.github/`, `.gitignore`, `.gitattributes`, `AGENTS.md`, `CLAUDE.md` or `scratch-project.json`. When block palette settings are saved, Plus Editor also keeps `block-palette.json` at the root.

The Scratch project page's instructions and Notes and Credits are quoted in the README. SB3 files are not committed; GitHub Actions builds them from the project at the root.

## 4. Send it to GitHub (publish)

```bash
npx @kubohiroya/turbowarp-plus-project-folder-starter@0.4.6 publish cat-adventure
```

Creates the repository with the GitHub CLI and pushes `main`. It is **private** unless you pass `--public`; `--name <name>` changes the name, and `--name <organization>/<name>` creates it in an organization. `origin` is set to the HTTPS URL, which Plus Editor's GitHub connection uses; if git asks for a password over HTTPS, run `gh auth setup-git` once. It also turns on "Allow GitHub Actions to create and approve pull requests" for Import from Scratch; pass `--no-actions-prs` to leave that off.

You do not have to use `publish`: create an empty repository on GitHub and push with `git remote add origin https://github.com/<you>/<name>.git` and `git push -u origin main`, or use GitHub Desktop's "Publish repository".

## 5. Open it in Plus Editor

Open [Plus Editor](https://kubohiroya.github.io/turbowarp-plus-editor/editor.html) in Chrome or Edge, choose File → Open Folder…, and select the repository folder (for example `cat-adventure`). The repository folder is the project folder, so the project opens and Git is connected to it. For the steps from here on, read [Developing a project on GitHub](https://kubohiroya.github.io/turbowarp-plus-editor/features/github/) (Japanese).

## 6. Decide what happens on Scratch

- **Move now**: say in the Scratch project's Notes and Credits that development moved to GitHub, with the URL. To update Scratch, open a release's SB3 in the Scratch editor and choose Save now; Scratch cannot be written to from outside, so this step is manual.
- **Keep editing on Scratch for a while**: after sharing a new version on Scratch, run Actions → Import from Scratch → Run workflow, or `reimport` locally. The import **replaces** the project files with the Scratch version and leaves README, `.github/` and the other repository files alone, so changes made on GitHub show up as removed in that pull request. Edit in one place at a time. `reimport` stops without changing anything while the project files have uncommitted changes. The same import can be run locally:

  ```bash
  cd cat-adventure
  npx @kubohiroya/turbowarp-plus-project-folder-starter@0.4.6 reimport
  git diff --stat
  ```

Pull requests opened by Actions do not start "Check project" on their own (a GitHub rule); close and reopen the pull request to run it.

## Troubleshooting

| Message or symptom | Cause and fix |
| --- | --- |
| `is not shared, or does not exist` | The project is not shared, or the URL is wrong. Save an `.sb3` from Scratch and pass that |
| `still in the Scratch 2 format` | An old-format project. Open it in the Scratch editor, save an `.sb3` and pass that |
| `already exists and is not empty` | Pass a different folder with `--dir`. Existing files are left alone |
| `gh … failed` | Check the sign-in with `gh auth status`. If a repository of that name exists, change it with `--name` |
| Plus Editor cannot open the project folder | A project that contains TurboWarp custom fonts cannot be opened as a project folder yet. Projects made in Scratch never contain them. A project with embedded or custom extensions can be opened and saved in Plus Editor |

## Commands

| Command | What it does |
| --- | --- |
| `init <URL\|ID\|.sb3>` | Make a local Git repository and the first commit |
| `publish [<folder>]` | Create the GitHub repository and push `main` |
| `reimport [<URL\|ID\|.sb3>]` | Replace the project files with a newer version (default: the recorded Scratch project) |
| `fetch <URL\|ID>` | Only download a shared Scratch project as `.sb3` |

Options not shown above:

| Command | Option | Meaning |
| --- | --- | --- |
| `publish` | `--private` | Make the repository private (the default; cannot be combined with `--public`) |
| `reimport` | `--dir <folder>` | The repository folder to update (default: the current folder) |
| `reimport` | `--summary <file.md>` | Write a Markdown summary of the import (source and the number of added, modified and removed files) to this file; the generated Import from Scratch workflow uses it as the pull request title and body |
| `fetch` | `--output <file.sb3>` | Where to save the download (default: `<id>.sb3` in the current folder); an existing file is never overwritten |
| (none) | `--help`, `--version` | Print the usage, or the starter version |

`--help` prints every option. The JavaScript API exports `initProject`, `publishProject`, `reimportProject` and `fetchScratchProject`.

## Development

With Node.js 26. The tests never reach the network; a stand-in answers for the Scratch servers.

```bash
npm ci
npm test
```

Expansion and SB3 builds use a pinned [sb3-toolchain](https://github.com/kubohiroya/sb3-toolchain); the generated repository's Actions pin the same version.

## Prepare an initial commit in a browser

The `/seed` entry point takes the browser unpacker and version of sb3-toolchain, then creates the README, `.gitignore`, optional license and the project files in memory. As with the CLI, the project files go at the repository root.

```ts
import {packageVersion, unpackSb3} from '@kubohiroya/sb3-toolchain/browser';
import {createRepositorySeed} from '@kubohiroya/turbowarp-plus-project-folder-starter/seed';

const {files, warnings} = createRepositorySeed({
    sb3: new Uint8Array(await sb3File.arrayBuffer()),
    title: 'My project',
    description: 'A short project description',
    language: 'en'
}, {unpackSb3, toolchainVersion: packageVersion});
```

`files` is an array of `{path, bytes}` pairs; project files have root paths such as `project.source.json` and `assets/…`. A project file named like a repository file (README.md, .gitignore, LICENSE) throws a `SeedError` with the code `path-collision`. Show `warnings` before publishing. Import errors are distinguished by `SeedError.code`. To add a license, pass its identifier and complete text as `license: {name, text}`.

## Rename in 0.4.0

The repository, npm package and CLI have been renamed from `turbowarp-plus-editor-project-starter` to `turbowarp-plus-project-folder-starter`. The name describes preparing a project folder and a development repository, distinguishing this tool from Editor-only libraries.

- Run `npx @kubohiroya/turbowarp-plus-project-folder-starter@0.4.0 …`. The installed CLI is also named `turbowarp-plus-project-folder-starter`.
- In JavaScript, update the package name and `/seed` imports. The public API and project folder format are unchanged.
- In an existing project repository, update the old package name and version in `.github/workflows/scratch-import.yml` to the new package at `0.4.0` to use the new importer. No project files need to move.
- Published versions under the old name remain available. To roll back, restore the old package at `0.3.1` in dependencies, imports, commands and Actions.

## Breaking change from 0.2.0

Up to 0.2.0 the project went into a `project/` folder. It now sits at the repository root.

- `init` expands the project at the root, and `--project-dir` is gone. `projectDirectory` in `scratch-project.json` is `"."`.
- The generated Actions, README and AGENTS.md run `check .` and `build .` on the root project.
- `composeRepositorySeed` and `createRepositorySeed` (from `/seed`) and `prepareRepositorySeed` return the project files with root paths, without `project/`. Their parameters and return shapes are unchanged.
- `TemplateValues` for `renderTemplates` no longer has `projectDirectory`.
- In a repository made by 0.2.0 or earlier (`projectDirectory` is `"project"`), `reimport` still replaces `project/`. To move such a repository to the root layout, move the contents of `project/` to the root, change `check project` and `build project` in the Actions to `check .` and `build .`, set `projectDirectory` in `scratch-project.json` to `"."`, and raise the starter version in `.github/workflows/scratch-import.yml`.

## License

SPDX-License-Identifier: MPL-2.0
