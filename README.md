# Autonomous Self-Healing Health, Nutrition & Rehab Engine

**An Open-Core, multi-agent biometric immune system that analyzes meal photos, optimizes training, and prevents rehab injuries—continuously adapting to your real-time biology.**

[![License: AGPL v3](https://shields.io)](./LICENSE)
[![Architecture: Multi-Agent Loop](https://shields.io)](#why-this-exists)
[![Privacy: Zero-Knowledge](https://shields.io)](#open-core-editions--architecture)

---

### Why This Exists

Static fitness apps and generic AI chatbots fail because human biology isn't static. If you eat off-plan, sleep poorly, or feel a twinge in your knee during squats, a static plan breaks.

Instead of acting like a passive chatbot, this engine operates as a **proactive, self-healing biometric loop** powered by three specialized adversarial agents:
1. **Bio-Optimizer Agent:** Extracts calories, macros, micronutrients, and glycemic load from meal photos, dynamically recalculating today's diet and workout volume.
2. **Physiological Stress-Tester Agent:** Actively red-teams the proposed protocol against overtraining, nutrient deficiencies, and metabolic plateaus.
3. **Clinical & Safety Judge Agent:** Enforces strict biomechanical guardrails so injured joints/muscles are never overloaded, committing permanent adaptations to a local `bio_learnings.md` ledger.

---

### Key Features

* **Multimodal Meal Vision:** Snap a photo of any meal to immediately extract macro/micronutrient data and auto-adjust your daily intake.
* **Always-On 5×1 cm Quick-Bar & Cross-Device Sync:** Instant voice dictation, photo capture (`+`), and `Ctrl + Space` desktop overlay with Picture-in-Picture float—seamlessly synced across desktop and mobile.
* **Persistent `bio_learnings.md` Memory:** Your system remembers food sensitivities, strength progression, and rehab recovery milestones forever.
* **Zero-Knowledge Federated Learning:** Anonymized recovery patterns strengthen the global clinical engine without personal health data ever leaving your environment.

---

### Open-Core Editions & Architecture

| Feature | Open-Source Core (Free) | Pro Athlete (\$20/mo — Waitlist) | Enterprise / Clinics (Contact Sales) |
| :--- | :--- | :--- | :--- |
| **Execution Mode** | Strictly Online (Cloud API) | **100% Local Offline Mode** (Zero cloud data) | **Air-Gapped On-Premise** (HIPAA/GDPR) |
| **Daily Quota** | 10 meal scans / prompts per day | **Unlimited** scans & deep agent loops | **Unlimited** + Dedicated Compute |
| **Goal Tracking** | Single-metric (Diet OR Training OR Rehab) | **Unified Holistic Loop** (Cross-linked) | **Clinical Formal Verification** + White-label SDK |
| **License** | GNU AGPL-3.0 | Commercial Individual License | Commercial Dual-License (Bypasses AGPL) |

---

### Quick Start (Open-Source CLI & Web Control Plane)

1. **Generate your free API Key** in the **[Web Control Plane](https://vercel.app)**.
2. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd friendly_agent_orbit
   ```
3. **Run the local daemon engine:**
   ```bash
   pip install -r requirements.txt
   export HEALTH_ENGINE_KEY="your_free_key_here"
   python engine.py --daemon
   ```

---

### Contributing & Dual-Licensing

We welcome pull requests for new food vision parsers, wearable integrations, and biomechanical rehab rules! Please see `CONTRIBUTING.md` and sign our automated **Contributor License Agreement (CLA)** when submitting a PR.

* **Open-Source License:** Licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)** (see `LICENSE`). Any network deployment, cloud hosting, or commercial SaaS modification must be open-sourced under AGPL-3.0 unless a commercial dual-license is obtained (see `COMMERCIAL_LICENSE.md`).
* **Disclaimer:** *This software is for informational, fitness, and rehabilitation support purposes only and does not constitute medical advice.*
