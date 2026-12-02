import { mkdir, writeFile } from "node:fs/promises";

const apiKey=process.env.OPENAI_API_KEY;
const article=(process.env.ARTICLE_MARKDOWN||"").trim();
const title=(process.env.VIDEO_TITLE||"").trim();
const section=(process.env.SECTION||"faith").trim();
const format=(process.env.VIDEO_FORMAT||"reel").trim();
const sourceUrls=(process.env.SOURCE_URLS||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const model=process.env.OPENAI_MODEL||"gpt-6.2-astra";
if(!apiKey) throw new Error("Missing OPENAI_API_KEY repository secret");
if(article.length<300) throw new Error("Provide at least 300 characters of reviewed article text");
if(!title) throw new Error("Missing video title");
if(!["saints","prayers","faith","tradition","calendar","videos"].includes(section)) throw new Error("Invalid section");
if(!["reel","short","story"].includes(format)) throw new Error("Invalid video format");
for(const url of sourceUrls){const u=new URL(url);if(u.protocol!=="https:")throw new Error("Source URLs must use HTTPS");}

const instructions="Είσαι παραγωγός σύντομων εκπαιδευτικών βίντεο για το ελληνικό ορθόδοξο ψηφιακό μέσο ΦΩΣ. Μετέτρεψε αποκλειστικά το παρεχόμενο κείμενο σε σαφές, τεκμηριωμένο βίντεο στα ελληνικά. Μην προσθέτεις θεολογικούς ή ιστορικούς ισχυρισμούς που δεν υπάρχουν στο κείμενο. Μην επινοείς παραθέματα, μαρτυρίες ή γεγονότα. Κράτησε ήπιο, σεβαστικό ύφος χωρίς clickbait ή φόβο. Μην προτείνεις μη αδειοδοτημένη μουσική. Απόφυγε ψεύτικες απεικονίσεις αγίων ή ιστορικών προσώπων· προτίμησε τυπογραφία, τοπία και αρχιτεκτονικές λεπτομέρειες. Το πακέτο απαιτεί ανθρώπινη και θεολογική επιμέλεια.";
const schema={type:"object",additionalProperties:false,properties:{
hook:{type:"string"},closing_line:{type:"string"},cover_text:{type:"string"},caption:{type:"string"},
hashtags:{type:"array",items:{type:"string"}},
scenes:{type:"array",minItems:4,maxItems:8,items:{type:"object",additionalProperties:false,properties:{
duration_seconds:{type:"integer"},narration:{type:"string"},on_screen_text:{type:"string"},visual_direction:{type:"string"}},
required:["duration_seconds","narration","on_screen_text","visual_direction"]}},
production_notes:{type:"array",items:{type:"string"}},verification_checklist:{type:"array",items:{type:"string"}}},
required:["hook","closing_line","cover_text","caption","hashtags","scenes","production_notes","verification_checklist"]};
const input=["Τίτλος: "+title,"Ενότητα: "+section,"Μορφή: "+format+" (κάθετη 9:16)","Πηγές άρθρου:\n"+(sourceUrls.join("\n")||"Δεν δόθηκαν URLs."),"Δημιούργησε βίντεο 35–60 δευτερολέπτων, με 4–8 σκηνές. Κάθε σκηνή έχει αφήγηση, σύντομο κείμενο οθόνης και συγκεκριμένη οπτική οδηγία. Η αφήγηση να διαβάζεται φυσικά.","Κείμενο άρθρου:\n"+article].join("\n\n");
const response=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{Authorization:"Bearer "+apiKey,"Content-Type":"application/json"},body:JSON.stringify({model,instructions,input,tools:[{type:"web_search"}],text:{format:{type:"json_schema",name:"fos_video_package",strict:true,schema}},max_output_tokens:5000})});
const data=await response.json();
if(!response.ok)throw new Error("OpenAI API "+response.status+": "+JSON.stringify(data.error||data));
const outputText=(data.output||[]).filter(x=>x.type==="message").flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n");
if(!outputText)throw new Error("No structured video package returned");
const pack=JSON.parse(outputText);
if(pack.scenes.length<4||pack.scenes.length>8)throw new Error("Invalid scene count");
const total=pack.scenes.reduce((n,s)=>n+s.duration_seconds,0);
if(total<30||total>75||pack.scenes.some(s=>s.duration_seconds<3||s.duration_seconds>15))throw new Error("Scene timing outside allowed range");
const stamp=n=>{const h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;return [h,m,s].map(x=>String(x).padStart(2,"0")).join(":")+",000";};
let cursor=0;
const subtitles=pack.scenes.map((s,i)=>{const start=cursor;cursor+=s.duration_seconds;return (i+1)+"\n"+stamp(start)+" --> "+stamp(cursor)+"\n"+s.narration;});
const meta={status:"production_package_for_human_review",title,section,format,aspect_ratio:"9:16",duration_seconds:total,generated_at:new Date().toISOString(),model,response_id:data.id,source_urls:sourceUrls,...pack};
const sceneMd=pack.scenes.map((s,i)=>"### Σκηνή "+(i+1)+" · "+s.duration_seconds+"s\n**Αφήγηση:** "+s.narration+"\n\n**Κείμενο οθόνης:** "+s.on_screen_text+"\n\n**Οπτική κατεύθυνση:** "+s.visual_direction).join("\n\n");
const md="# "+title+"\n\n**Κατάσταση:** "+meta.status+"  \n**Μορφή:** "+format+" · 9:16 · "+total+" δευτερόλεπτα\n\n## Hook\n"+pack.hook+"\n\n## Εξώφυλλο\n"+pack.cover_text+"\n\n## Storyboard\n"+sceneMd+"\n\n## Κλείσιμο\n"+pack.closing_line+"\n\n## Περιγραφή ανάρτησης\n"+pack.caption+"\n\n## Hashtags\n"+pack.hashtags.join(" ")+"\n\n## Παραγωγικές σημειώσεις\n"+pack.production_notes.map(x=>"- "+x).join("\n")+"\n\n## Έλεγχοι πριν από δημοσίευση\n"+pack.verification_checklist.map(x=>"- [ ] "+x).join("\n")+"\n\n## Πηγές άρθρου\n"+(sourceUrls.map(x=>"- "+x).join("\n")||"Δεν καταχωρίστηκαν URLs.")+"\n\n---\n**Δεν είναι τελικό βίντεο. Απαιτούνται έλεγχος πηγών, δικαιωμάτων και ανθρώπινη θεολογική επιμέλεια.**\n";
await mkdir("output/video-package",{recursive:true});
await writeFile("output/video-package/storyboard.json",JSON.stringify(meta,null,2)+"\n");
await writeFile("output/video-package/voiceover.txt",pack.scenes.map(s=>s.narration).join("\n\n")+"\n");
await writeFile("output/video-package/subtitles.srt",subtitles.join("\n\n")+"\n");
await writeFile("output/video-package/production-plan.md",md);
console.log("Created "+pack.scenes.length+" scenes; "+total+" seconds; "+sourceUrls.length+" source URLs.");
