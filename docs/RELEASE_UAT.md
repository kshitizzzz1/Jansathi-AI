# Release and physical UAT gate (not yet passed)
All use synthetic data and one consented test recipient; no real citizen documents, complaint submissions, or paid messages.
| ID | Scenario | Expected evidence | Status |
|---|---|---|---|
| U01 | Guest guidance in browser | official workflow and no real submissions | Pending physical |
| U02 | Real Android microphone | transcript and permission handling | Pending physical |
| U03 | iOS browser voice / fallback | transcript or clear typing fallback | Pending physical |
| U04 | Gemini free-tier guest response | real answer, quota and provider logs | Pending |
| U05 | Signed-in AI | real answer and user quota | Pending |
| U06 | AI rate limit | no provider call after quota denied | Pending live |
| U07 | Two separate user accounts | no cross-account case access | Pending live |
| U08 | Guest quota direct RPC | old endpoint denied after migration | Pending |
| U09 | WhatsApp sandbox inbound | valid signature, claim and no duplicate | Pending live |
| U10 | WhatsApp sandbox delivery | recipient sees expected text, delivery evidence | Pending live |
| U11 | WhatsApp wrong phrase/recipient | no reply or cost | Pending live |
| U12 | Commercial host and data policy | verified permitted use, free quota and privacy review | Pending |
| U13 | Device accessibility | keyboard and screen-reader walkthrough | Pending physical |
| U14 | Pilot sign-off | named consenting tester, date, device, expected/actual outcome | Pending physical |

## Safe rollout
1. Owner confirms Gemini free tier (no linked paid billing), correct model and no sensitive-data use. Renew Meta sandbox token in Vercel; no bulk messages.
2. Apply database/prepare_rpc_guard.sql after approval. Generate a 32-byte cryptographically random secret, securely save plaintext as JANSATHI_RPC_SECRET in backend environment, insert only SHA-256 hex into jansathi_private.rpc_guard (singleton=true) using a trusted admin connection. Never commit plaintext/hash. Verify invalid token returns false without quota writes. Existing endpoints remain operational during preparation.
3. Configure production environment variables and deploy the approved revision. Test one controlled guest request and one sandbox message, verify quota, claim and delivery. Apply database/enforce_rpc_guard.sql only once both new endpoints work; verify prior anonymous/authenticated grants removed and case RLS unchanged. Secret-gated public wrappers remain intentional privileged functions, with fixed search path and narrowly scoped actions.
4. Vercel Hobby is for noncommercial pilot use. Evaluate Cloudflare Workers/Pages Free under its current service terms and CPU/request limits; existing Node/Vercel handlers need a compatibility adapter and fresh OAuth/webhook URLs. Do not move traffic until verified. Alternatively obtain explicit owner approval for a Vercel commercial plan; never auto-upgrade.
5. Collect results from a consenting real customer on their device. Do not mark physical UAT passed based on simulated or developer tests.
