---
name: anexa-smart-help
description: Use when an Anexa application needs contextual user manual search, when adopting SmartHelp in AppShell, when authoring a help catalog, or when extending its optional browser-only semantic search. Reuse @anexa/ui/smart-help; never duplicate the UI or introduce a backend AI service.
---

# Anexa SmartHelp

Scope: all Anexa apps. The canonical module lives in the existing `anexa-digital/anexa-ui` repository, under `@anexa/ui/smart-help`. Keep the engine headless and the visual components opt-in. This first feature branch implements the local lexical path, not a working embedding model.

## Before you start

1. Read `CLAUDE.md`, `skills/anexa-ui/SKILL.md`, and `docs/smart-help/ADOPCION.md` in the kit. Check the installed tag/commit and real exports.
2. In a consumer repo, inspect its shell/router, documentation source, public asset paths and auth model. Work in that app only for its manual and wiring; never add business data to the public kit.
3. Do not create another repo, backend, LLM, vector DB, framework or duplicate UI. Use Bun, the existing kit, tokens and translations.

## Adoption checklist

- Install the reviewed kit tag (or a pinned feature commit for testing).
- Create a typed HelpCatalog with stable IDs, real same-origin manual links including anchors, locale and app version; include keywords, aliases, excerpts, context IDs.
- Mount one SmartHelpProvider around AppShell; add SmartHelpTrigger to its existing right slot and SmartHelpDrawer to its sidePanel. Compose rather than replace existing menu/actions/footer.
- Pass only stable screenId/moduleId/locale/audience IDs, not full router URLs or user/entity data.
- For router navigation use the onOpenArticle adapter; otherwise use the real href. Verify every link opens its actual section.
- Keep any private docs out of resources delivered to unauthorized users. Client audience filters are convenience only.
- Do not enable a semantic adapter merely to say the app has AI: the actual Worker/ONNX/indexer remain pending. The lexical path is useful immediately, including offline when the application/manual are provisioned.
- Run the consumer app's tests/build and manually test help, no-match, Escape, focus, theme, narrow viewport, failure and offline. Document what was tested and what could not be tested.

## Extending the kit

Read the [complete technical specification](../../docs/smart-help/Anexa_SmartHelp_Especificacion_Tecnica_Codex.md) before implementing pending stages. It is the target design, not a claim that those stages are implemented; use current source and the adoption guide for the existing API.

Keep changes inside the existing feature branch or another reviewed feature branch; no merge or tag without authorization. Follow the pending stages in docs/smart-help/ADOPCION.md. Semantic search must use a local CPU Web Worker, no third-party requests during operation, lazy model allocation and strict failure handling. Its adapter may return eligible catalog IDs only, never invented instructions, links or commands. Keep all heavyweight imports outside the root and lexical dependency graphs; confirm with actual Bun builds. Add reproducible unit tests plus real browser evidence. Never claim a simulated search or unexecuted benchmark is a working model.

If a required integration is absent, report the gap and extend the shared kit rather than copying components into the consumer.
