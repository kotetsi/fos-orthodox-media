import { mkdir, writeFile } from "node:fs/promises";

const apiKey=process.env.OPENAI_API_KEY;
const title=(process.env.POST_TITLE||"").trim();
const article=(process.env.ARTICLE_MARKDOWN||"").trim();
const section=(process.env.SECTION||"faith").trim();
const videoUrl=(process.env.VIDEO_URL||"").trim();
const targetDate=(process.env.SCHEDULED_AT||"").trim();
const sourceUrls=(process.env.SOURCE_URLS||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const model=process.env.OPENAI_MODEL||"gpt-6.2-astra";
if(!apiKey) throw new Error("Missing OPENAI_API_KEY repository secret");
if(!title||article.length<300) throw new Error("Provide a title and reviewed article text of at least 300 characters");
if(!["saints","prayers","faith","tradition","calendar","videos"].includes(section)) throw new Error("Invalid section");
if(videoUrl){const u=new URL(videoUrl);if(u.protocol!=="https:")throw new Error("Video URL must use HTTPS");}
if(targetDate&&!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(targetDate)) throw new Error("Scheduled time must be ISO 8601 with timezone");
for(const url of sourceUrls){const u=new URL(url);if(u.protocol!=="https:")throw new Error("Source URLs must use HTTPS");}

const instructions="Είσαι social media editor του ελληνικού ορθόδοξου ψηφιακού μέσου ΦΩΣ. Δημιούργησε διαφορετικό, φυσικό κείμενο για Facebook, Instagram, TikTok και YouTube Shorts, βασισμένο αποκλειστικά στο παρεχόμενο ελεγμένο άρθρο. Μην προσθέτεις νέους θεολογικούς ή ιστορικούς ισχυρισμούς, μην επινοείς παραθέματα ή θαύματα και μην χρησιμοποιείς clickbait, φόβο ή παραπλανητικές υποσχέσεις. Κράτησε σεβαστικό, καθαρό ύφος. Πρότεινε μόνο hashtags σχετικά με το περιεχόμενο. Μην ισχυρίζεσαι ότι το post έχει δημοσιευτεί ή προγραμματιστεί.";
const schema={type:"object",additionalProperties:false,properties:{
facebook:{type:"object",additionalProperties:false,properties:{caption:{type:"string"},hashtags:{type:"array",items:{type:"string"}},call_to_action:{type:"string"}},required:["caption","hashtags","call_to_action"]},
instagram:{type:"object",additionalProperties:false,properties:{caption:{type:"string"},hashtags:{type:"array",items:{type:"string"}},alt_text:{type:"string"}},required:["caption","hashtags","alt_text"]},
tiktok:{type:"object",additionalProperties:false,properties:{caption:{type:"string"},hashtags:{type:"array",items:{type:"string"}},opening_hook:{type:"string"}},required:["caption","hashtags","opening_hook"]},
youtube_shorts:{type:"object",additionalProperties:false,properties:{title:{type:"string"},description:{type:"string"},hashtags:{type:"array",items:{type:"string"}}},required:["title","description","hashtags"]},
editorial_checks:{type:"array",items:{type:"string"}}
},required:["facebook","instagram","tiktok","youtube_shorts","editorial_checks"]};
const input=["Τίτλος: "+title,"Ενότητα: "+section,"Σύνδεσμος βίντεο: "+(videoUrl||"Δεν έχει δοθεί"),"Πηγές άρθρου:\n"+(sourceUrls.join("\n")||"Δεν έχουν δοθεί URLs"),"Δημιούργησε 4 διαφορετικές εκδοχές. Facebook έως 2.000 χαρακτήρες, Instagram έως 2.000, TikTok έως 2.000, τίτλο YouTube έως 100 χαρακτήρες και περιγραφή έως 4.500. Απόφυγε υπερβολικά hashtags (έως 8 ανά πλατφόρμα).","Ελεγμένο άρθρο:\n"+article].join("\n\n");
const response=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{Authorization:"Bearer "+apiKey,"Content-Type":"application/json"},body:JSON.stringify({model,instructions,input,text:{format:{type:"json_schema",name:"fos_social_pack",strict:true,schema}},max_output_tokens:4000})});
const data=await response.json();
if(!response.ok)throw new Error("OpenAI API "+response.status+": "+JSON.stringify(data.error||data));
const raw=(data.output||[]).filter(x=>x.type==="message").flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n");
if(!raw)throw new Error("No social package returned");
const pack=JSON.parse(raw);
const limits=[["facebook",pack.facebook.caption,2000],["instagram",pack.instagram.caption,2000],["tiktok",pack.tiktok.caption,2000],["youtube title",pack.youtube_shorts.title,100],["youtube description",pack.youtube_shorts.description,4500]];
for(const [name,value,max] of limits)if(value.length>max)throw new Error(name+" exceeds "+max+" characters");
for(const [name,item] of Object.entries(pack))if(item&&Array.isArray(item.hashtags)&&item.hashtags.length>8)throw new Error(name+" has more than 8 hashtags");
const platforms={facebook:{...pack.facebook,hashtags:pack.facebook.hashtags},instagram:{...pack.instagram,hashtags:pack.instagram.hashtags},tiktok:{...pack.tiktok,hashtags:pack.tiktok.hashtags},youtube_shorts:{...pack.youtube_shorts,hashtags:pack.youtube_shorts.hashtags}};
const result={status:"awaiting_human_approval",title,section,created_at:new Date().toISOString(),scheduled_at:targetDate||null,video_url:videoUrl||null,source_urls:sourceUrls,platforms,editorial_checks:pack.editorial_checks,publishing_note:"This is a prepared content pack only. No social platform has been contacted and nothing has been published or scheduled."};
await mkdir("output/social-pack",{recursive:true});
await writeFile("output/social-pack/social-pack.json",JSON.stringify(result,null,2)+"\n");
const md="# "+title+"\n\n**Κατάσταση:** Απαιτείται ανθρώπινη έγκριση  \n**Προτεινόμενος χρόνος:** "+(targetDate||"Δεν ορίστηκε")+"  \n**Βίντεο:** "+(videoUrl||"Δεν δόθηκε σύνδεσμος")+"\n\n## Facebook\n"+pack.facebook.caption+"\n\n"+pack.facebook.hashtags.join(" ")+"\n\n**CTA:** "+pack.facebook.call_to_action+"\n\n## Instagram\n"+pack.instagram.caption+"\n\n"+pack.instagram.hashtags.join(" ")+"\n\n**Alt text:** "+pack.instagram.alt_text+"\n\n## TikTok\n"+pack.tiktok.opening_hook+"\n\n"+pack.tiktok.caption+"\n\n"+pack.tiktok.hashtags.join(" ")+"\n\n## YouTube Shorts\n**Τίτλος:** "+pack.youtube_shorts.title+"\n\n"+pack.youtube_shorts.description+"\n\n"+pack.youtube_shorts.hashtags.join(" ")+"\n\n## Έλεγχοι σύνταξης\n"+pack.editorial_checks.map(x=>"- [ ] "+x).join("\n")+"\n\n## Πηγές\n"+(sourceUrls.map(x=>"- "+x).join("\n")||"Δεν δόθηκαν.")+"\n\n---\n**Δεν έγινε δημοσίευση ή προγραμματισμός. Έλεγξε το κείμενο, τα δικαιώματα των media και τα links πριν από τη χειροκίνητη ανάρτηση.**\n";
await writeFile("output/social-pack/social-copy.md",md);
const csvRows=[["platform","status","scheduled_at","caption_or_title","hashtags","media_url"],["facebook","awaiting_human_approval",targetDate,pack.facebook.caption,pack.facebook.hashtags.join(" "),videoUrl],["instagram","awaiting_human_approval",targetDate,pack.instagram.caption,pack.instagram.hashtags.join(" "),videoUrl],["tiktok","awaiting_human_approval",targetDate,pack.tiktok.caption,pack.tiktok.hashtags.join(" "),videoUrl],["youtube_shorts","awaiting_human_approval",targetDate,pack.youtube_shorts.title,pack.youtube_shorts.hashtags.join(" "),videoUrl]];
const csv=csvRows.map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
await writeFile("output/social-pack/publishing-queue.csv",csv);
console.log("Prepared 4 platform variants; no platform publishing was performed.");
