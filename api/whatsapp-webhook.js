const crypto=require("node:crypto");
const {sendTestReply}=require("../lib/whatsapp-test-transport");
exports.config={api:{bodyParser:false}};
function equal(a,b){const x=Buffer.from(String(a||"")),y=Buffer.from(String(b||""));return x.length===y.length&&crypto.timingSafeEqual(x,y)}
module.exports=async function(req,res){
res.setHeader("Cache-Control","no-store");
const secret=process.env.META_APP_SECRET,verify=process.env.WHATSAPP_VERIFY_TOKEN;
if(req.method==="GET"){if(!verify)return res.status(503).json({error:"Verification not configured"});if(req.query["hub.mode"]==="subscribe"&&equal(req.query["hub.verify_token"],verify))return res.status(200).send(String(req.query["hub.challenge"]||""));return res.status(403).end()}
if(req.method!=="POST")return res.status(405).end();
if(!secret)return res.status(503).end();
try{let size=0;const chunks=[];for await(const c of req){const b=Buffer.from(c);size+=b.length;if(size>262144)return res.status(413).end();chunks.push(b)}const raw=Buffer.concat(chunks);const sig="sha256="+crypto.createHmac("sha256",secret).update(raw).digest("hex");if(!equal(req.headers["x-hub-signature-256"],sig)){console.warn("WA signature rejected");return res.status(403).end();}console.info("WA signature accepted");const data=JSON.parse(raw.toString("utf8"));if(data.object!=="whatsapp_business_account")return res.status(400).end();let count=0;for(const e of data.entry||[]){if(String(e.id)!=="1479830680782727"){console.info("WA account mismatch");continue;}for(const c of e.changes||[]){if(c.field!=="messages")continue;count+=(c.value?.messages||[]).length;for(const m of c.value?.messages||[]){if(m.type!=="text"||m.text?.body?.trim().toLowerCase()!=="jansathi test")continue;if(process.env.WHATSAPP_TEST_SEND_ENABLED!=="true"||m.from!==process.env.WHATSAPP_TEST_RECIPIENT||c.value?.metadata?.phone_number_id!==process.env.WHATSAPP_TEST_PHONE_ID){console.info("WA test gate rejected",{enabled:process.env.WHATSAPP_TEST_SEND_ENABLED==="true",recipientMatch:m.from===process.env.WHATSAPP_TEST_RECIPIENT,phoneMatch:c.value?.metadata?.phone_number_id===process.env.WHATSAPP_TEST_PHONE_ID});continue;}if(typeof m.id!=="string"||!m.id||!process.env.WHATSAPP_DEDUP_SECRET)continue;
const age=Date.now()/1000-Number(m.timestamp);if(!Number.isFinite(age)||age< -60||age>600)continue;
const key=process.env.SUPABASE_PUBLISHABLE_KEY;
const claim=await fetch(process.env.SUPABASE_URL+"/rest/v1/rpc/jansathi_whatsapp_claim",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({p_secret:process.env.WHATSAPP_DEDUP_SECRET,p_id:crypto.createHash("sha256").update(m.id).digest("hex")}),signal:AbortSignal.timeout(5000)});
if(!claim.ok){console.warn("WA claim HTTP failure",{status:claim.status});continue;}if(await claim.json()!==true){console.info("WA claim declined");continue;}console.info("WA claim accepted");
const result=await sendTestReply({recipient:m.from,phoneId:c.value.metadata.phone_number_id,text:"JanSathi AI: Your WhatsApp test message was received successfully."});console.info("WhatsApp test reply",{sent:result.sent,status:result.status});}}}console.info("Verified WhatsApp webhook", {messageCount:count});return res.status(200).json({received:true})}catch{console.warn("WA processing exception");return res.status(400).end()}
};
module.exports.config={api:{bodyParser:false}};