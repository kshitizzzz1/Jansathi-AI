# JanSathi AI
India-first problem navigation and private case management. This is a guided pilot, not an autonomous complaint submission service. Never enter OTPs, passwords, payment credentials or sensitive personal information into AI guidance. Shared Supabase infrastructure is not a dedicated tenant boundary.

## Free-only validation
- Configure the variables in .env.example in Vercel, without committing secrets.
- Confirm the Google AI Studio project is on the Free tier without paid billing, and that the selected GEMINI_MODEL is available there. Set JANSATHI_FREE_AI_CONFIRMED=true only after that check; the flag is an operator attestation, not a billing guarantee. No paid fallback is implemented.
- GET /api/smoke checks configuration only and never generates AI output or writes quotas. A successful status is not live AI verification.
- For WhatsApp, renew the Meta token securely in Vercel. GET /api/whatsapp checks account, exact phone and subscription; error 190 means the token is rejected. Never expose access tokens in logs or the repository.
- Keep outbound messages limited to the Meta sandbox, the allowlisted recipient and the exact test phrase. A new signed test message is required after a failed claimed send, to avoid duplicate delivery. A successful Meta API submission does not establish recipient delivery.
- Run node --test tests/*.test.js locally (uses mocked network; no external API costs).

## Commercial release gate
Verify live AI response, signed WhatsApp inbound and delivery receipts, authentication isolation, rate limits, consent and provider data handling, migration reproducibility, and customer acceptance. Vercel Hobby is a personal/non-commercial plan; use hosting permitted for commercial activity before launch. Review data handling and security-definer RPC permissions before accepting customer records. Do not enable paid services without owner approval.
