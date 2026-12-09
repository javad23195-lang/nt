# NT project skills

Installed from the OpenAI Skills catalog at revision
[49f948f](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated).
The upstream skill directories, licenses, and notices are unchanged.
Codex discovers them from this checkout's `.agents/skills/` directory.
These are development aids, not dependencies of the published NT web app.

| Skill | Use for NT |
|---|---|
| `playwright` | Browser and mobile previews of the locally generated `_dev/out.html`. Existing project regression scripts remain the primary tests. In this checkout the wrapper location is `.agents/skills/playwright/scripts/playwright_cli.sh`; the upstream user-scoped path is not required. |
| `gh-fix-ci` | Diagnose failures in GitHub Actions for this code repository. Prefer the connected GitHub integration if it can read the job logs; the bundled CLI helper requires authenticated `gh`. |
| `security-best-practices` | On explicit request, perform a defensive review of the JavaScript/PWA and recommend fixes. Prefer the vanilla JavaScript frontend reference. |

Use synthetic test records only. Do not access or modify the data repository, import real data into tests, or include live credentials in logs or commits. An installed skill does not authorize production publication or any new external action.
