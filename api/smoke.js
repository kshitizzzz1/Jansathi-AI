// Configuration-only health check: no AI generation, quota writes or provider calls.
module.exports=(req,res)=>{
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="GET")return res.status(405).end();
 const e=process.env,model=e.GEMINI_MODEL||"gemini-flash-lite-latest";
 const checks={enabled:e.JANSATHI_ENABLE_AI==="true",freeTierConfirmed:e.JANSATHI_FREE_AI_CONFIRMED==="true",providerKeyPresent:Boolean(e.GEMINI_API_KEY),databaseConfigured:Boolean(e.SUPABASE_URL&&e.SUPABASE_PUBLISHABLE_KEY),serverRpcConfigured:typeof e.JANSATHI_RPC_SECRET==="string"&&e.JANSATHI_RPC_SECRET.length>=32,modelValid:/^[a-z0-9.-]+$/.test(model)};
 const configurationReady=Object.values(checks).every(Boolean);
 return res.status(configurationReady?200:503).json({provider:"gemini",configurationReady,checks,liveGenerationVerified:false});
};