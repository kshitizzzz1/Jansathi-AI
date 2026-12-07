// Test-only transport. No public HTTP endpoint; call from trusted server code.
async function sendTestReply({recipient,phoneId,text}){
 const e=process.env;
 if(e.WHATSAPP_TEST_SEND_ENABLED!=="true")return {sent:false,reason:"disabled"};
 if(!/^\d{8,15}$/.test(recipient)||recipient!==e.WHATSAPP_TEST_RECIPIENT||!/^\d+$/.test(phoneId)||phoneId!==e.WHATSAPP_TEST_PHONE_ID)return {sent:false,reason:"not_allowlisted"};
 if(!e.WHATSAPP_ACCESS_TOKEN||typeof text!=="string"||!text.trim()||text.length>1000)return {sent:false,reason:"invalid_configuration"};
 const r=await fetch("https://graph.facebook.com/v23.0/"+phoneId+"/messages",{method:"POST",headers:{Authorization:"Bearer "+e.WHATSAPP_ACCESS_TOKEN,"Content-Type":"application/json"},body:JSON.stringify({messaging_product:"whatsapp",to:recipient,type:"text",text:{body:text}}),signal:AbortSignal.timeout(8000)});
 return {sent:r.ok,status:r.status};
}
module.exports={sendTestReply};