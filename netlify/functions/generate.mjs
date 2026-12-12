// Core feature: Netlify AI Gateway. The OpenAI SDK is instantiated with NO
// arguments — Netlify injects OPENAI_API_KEY + OPENAI_BASE_URL at runtime,
// so there is no provider account and no key to manage.
import OpenAI from "openai";

export const config = { path: "/api/generate" };

const json = (obj, status=200) => new Response(JSON.stringify(obj), {status, headers:{"content-type":"application/json","cache-control":"no-store"}});

function fallback(notes){
  const s = notes.split(/[.!?]\s+/).filter(Boolean);
  const pick = k => s.filter(x=>k.test(x)).slice(0,4);
  const blockers = pick(/block|waiting|stuck|risk|slip/i);
  return {headline:"Sorted standup", clarityScore:Math.max(45,92-blockers.length*12),
    riskLevel:blockers.length>1?"high":blockers.length?"medium":"low",
    yesterday:pick(/yesterday|shipped|merged|done|finished/i), today:pick(/today|need to|will|then/i),
    blockers, decisions:pick(/decided|decision|agreed/i), shoutouts:pick(/huge|thanks|great|shipped/i),
    opener:"Quick update: progress made, "+blockers.length+" blocker(s) to clear today.", source:"local"};
}

export default async (req) => {
  if (req.method !== "POST") return json({error:"POST only"},405);
  let body; try{ body = await req.json(); }catch{ return json({error:"bad json"},400); }
  const notes = String(body.notes||"").slice(0,6000);
  if (notes.trim().length < 20) return json({error:"notes too short"},400);
  try{
    const client = new OpenAI(); // AI Gateway injects credentials
    const completion = await client.chat.completions.create({
      model:"gpt-4o-mini", temperature:0.4, max_tokens:900,
      response_format:{type:"json_object"},
      messages:[
        {role:"system",content:"You sort messy work notes into a standup. Reply ONLY with JSON: {headline:string (max 8 words), clarityScore:number 0-100 (how clear/actionable the update is), riskLevel:'low'|'medium'|'high', yesterday:string[], today:string[], blockers:string[] (each naming who/what is needed), decisions:string[], shoutouts:string[], opener:string (one sentence to say out loud)}. Be specific, keep names, invent nothing."},
        {role:"user",content:`Name: ${body.name||"Anonymous"}\nTone: ${body.tone||"Crisp"}\nFocus: ${body.focus||"Blockers first"}\nNotes:\n${notes}`}
      ]});
    const parsed = JSON.parse(completion.choices[0].message.content);
    for (const k of ["yesterday","today","blockers","decisions","shoutouts"]) if(!Array.isArray(parsed[k])) parsed[k]=[];
    parsed.clarityScore = Math.max(0,Math.min(100,Math.round(parsed.clarityScore||70)));
    return json({...parsed, source:"ai"});
  }catch(e){
    // Gateway activates after first production deploy; never show a broken tool.
    return json(fallback(notes));
  }
};
