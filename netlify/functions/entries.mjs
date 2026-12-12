// Core feature: Netlify Database (managed Postgres). getDatabase() needs no
// configuration — Netlify resolves the right branch/connection at runtime.
// Schema arrives via netlify/database/migrations, applied on deploy.
import { getDatabase } from "@netlify/database";

export const config = { path: "/api/entries" };
const json = (obj, status=200) => new Response(JSON.stringify(obj), {status, headers:{"content-type":"application/json","cache-control":"no-store"}});
const DEMO = [{id:0,title:"Demo: onboarding shipped, legal is the blocker",name:"Alex Rivera",team:"Product crew",
  body:{clarityScore:78,blockers:["Legal approval for pricing copy"],riskLevel:"medium",opener:"Onboarding is live and activation is up — one legal approval stands between us and the pricing launch."},
  created_at:new Date().toISOString()}];

export default async (req) => {
  try{
    const db = getDatabase();
    if (req.method === "GET"){
      const rows = await db.sql`SELECT id,title,name,team,body,created_at FROM entries ORDER BY created_at DESC LIMIT 60`;
      return json({entries: rows.length?rows:DEMO, stored:true});
    }
    if (req.method === "POST"){
      const b = await req.json();
      const title=String(b.title||"Untitled").slice(0,140), name=String(b.name||"Anonymous").slice(0,80),
            team=String(b.team||"Team").slice(0,80), body=JSON.stringify(b.body||{}).slice(0,20000);
      const rows = await db.sql`INSERT INTO entries (title,name,team,body) VALUES (${title},${name},${team},${body}::jsonb) RETURNING id,created_at`;
      return json({stored:true, entry:rows[0]});
    }
    return json({error:"method"},405);
  }catch(e){
    if (req.method==="GET") return json({entries:DEMO, stored:false});
    return json({stored:false});
  }
};
