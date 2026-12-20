-- STAGE 2. Apply ONLY after stage 1, secure secret provisioning and successful new deployment tests.
-- Revokes direct access to old RPCs without touching DukaanFlow objects or case ownership.
begin;
revoke execute on function public.jansathi_guest_check(text),public.jansathi_whatsapp_claim(text,text) from public, anon, authenticated;
commit;
-- Verify both old function execute privileges are false for anon and authenticated.
-- Emergency rollback (only with approval): grant execute on the two old functions to anon;
-- redeploy prior verified revision if needed. Do not regrant PUBLIC.
