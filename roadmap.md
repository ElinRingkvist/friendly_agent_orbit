# Build roadmap

- [x] Minimal unbranded workspace and all supplied entity collection views.
- [x] Cloud schema, validated writes, email/password account forms, owner/admin policies.
- [x] Real AI chat, manual routine execution, search, feedback, and saved optional marketing consent.
- [x] Nine tests and signed-in browser checks for chat, agent CRUD, preferences, search and manual routines.
- [x] Private upload policies, safe sync implementation, and authenticated hourly routine callback.
- [ ] Hosted routine activation and cutover — requires publication.
- [ ] Live sync verification — requires authorized destination and its provider credentials.
- [ ] Existing records and user identity import — requires Base44 CSV and App Users exports.
- [ ] Existing upload bytes — requires file export if present.
- [ ] Legacy public endpoints and event triggers — missing source definitions.
- [ ] MFA management and email verification/recovery delivery checks — remaining account-flow work, not verified.
- [ ] Structured meal extraction and image/PDF verification — remaining meal-flow work, not verified.
- [ ] Cross-user and administrator permission regression checks — remaining verification, not claimed complete.
- [x] Browser-local meal photo consent, camera/shortcut capture, immediate thread photo insertion, reload persistence and mobile verification (16 tests passed).
- [x] Automatic meal analysis wired to the existing AI service (signed-in, consent-gated; not live-tested with a real photo).
- [x] Preserved existing design; added Snap Meal controls and locally saved voluntary connector preferences with honest disconnected states.
- [x] Email/password retained; managed Google sign-in enabled and added.
- [ ] GitHub sign-in — unsupported by the current Cloud account service; not implemented.
- [x] GitHub Repository Sync card: push bio_learnings.md via user PAT from the browser (not live-tested with a real token).
- [x] AGPL-3.0 repository link added to the GitHub card (https://github.com/ElinRingkvist/friendly_agent_orbit?tab=License-1-ov-file).
- [x] Free 10-scan daily limit enforced server-side with upgrade modal; Pro/Enterprise tiers with Typeform waitlist (no payments).

- [x] Simplified GitHub memory sync to one save-and-push action, removed duplicate setup, added token help and last-sync/file links; 21 tests passed and signed-in desktop/phone checks passed with simulated GitHub responses. Real GitHub authorization remains user-supplied.
- [x] Token-based repository selection with manual entry and one save-and-sync action; pagination, listing failures and stale token results tested. Signed-in desktop/phone checks passed with simulated GitHub responses; real GitHub access remains user-supplied.
