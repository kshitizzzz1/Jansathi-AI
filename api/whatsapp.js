// Read-only Meta diagnostic. A connected phone is not proof of message delivery.
module.exports=async(req,res)=>{
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="GET")return res.status(405).json({error:"GET only"});
 const e=process.env,token=e.WHATSAPP_ACCESS_TOKEN,phone=e.WHATSAPP_TEST_PHONE_ID;
 const configurationReady=e.WHATSAPP_TEST_SEND_ENABLED==="true"&&phone==="1508878592301337"&&/^\d{8,15}$/.test(e.WHATSAPP_TEST_RECIPIENT||"")&&Boolean(e.META_APP_SECRET&&e.WHATSAPP_DEDUP_SECRET&&e.WHATSAPP_VERIFY_TOKEN&&e.SUPABASE_URL&&e.SUPABASE_PUBLISHABLE_KEY&&token&&typeof e.JANSATHI_RPC_SECRET==="string"&&e.JANSATHI_RPC_SECRET.length>=32);
 const base={connected:false,phoneAvailable:false,expectedPhonePresent:null,expectedAppSubscribed:null,subscriptionStatus:null,subscriptionCount:null,subscriptionIdReadable:null,configurationReady,outboundVerified:false};
 if(!token)return res.status(503).json({...base,blocker:"TOKEN_MISSING"});
 try{
  const headers={Authorization:"Bearer "+token};
  const r=await fetch("https://graph.facebook.com/v23.0/1479830680782727/phone_numbers?fields=id&limit=100",{headers,signal:AbortSignal.timeout(8000)});
  const d=await r.json();
  if(!r.ok){const code=d.error?.code;return res.status(502).json({...base,metaStatus:r.status,metaErrorCode:code,blocker:code===190||r.status===401?"TOKEN_INVALID_OR_EXPIRED":"META_PHONE_LOOKUP_FAILED"});}
  const phoneAvailable=Array.isArray(d.data)&&d.data.length>0;
  const expectedPhonePresent=Array.isArray(d.data)?(d.data.some(x=>String(x.id)===phone)?true:d.paging?.next?null:false):null;
  const a=await fetch("https://graph.facebook.com/v23.0/1479830680782727/subscribed_apps",{headers,signal:AbortSignal.timeout(5000)});
  const j=await a.json();
  let subscriptionCount=null,expectedAppSubscribed=null,subscriptionIdReadable=null;
  if(a.ok&&Array.isArray(j.data)){
    subscriptionCount=j.data.length;
    const ids=j.data.map(x=>x.whatsapp_business_api_data?.id??x.whatsapp_business_api_data?.app_id??x.app_id??x.id).filter(x=>x!=null);
    subscriptionIdReadable=ids.length===j.data.length;
    expectedAppSubscribed=ids.some(x=>String(x)==="2495475464318359")?true:subscriptionIdReadable&&!j.paging?.next?false:null;
  }
  const blocker=!configurationReady?"TEST_CONFIGURATION_INCOMPLETE":expectedPhonePresent!==true?"EXPECTED_PHONE_UNVERIFIED":expectedAppSubscribed!==true?"EXPECTED_APP_SUBSCRIPTION_UNVERIFIED":null;
  return res.status(200).json({...base,connected:true,phoneAvailable,expectedPhonePresent,metaStatus:r.status,subscriptionStatus:a.status,subscriptionCount,expectedAppSubscribed,subscriptionIdReadable,blocker});
 }catch{console.warn("Meta diagnostic network or response failure");return res.status(503).json({...base,blocker:"META_UNREACHABLE"});}
};