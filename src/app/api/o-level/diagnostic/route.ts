import { NextRequest, NextResponse } from "next/server";
import { DIAGNOSTIC_VERSION, LEGACY_VERSION, SUBJECTS, getQuestions, scoreDiagnostic } from "@/lib/academy/olevelDiagnostic";
const headers={"Cache-Control":"no-store"};
export async function GET(req:NextRequest) {
 const subject=req.nextUrl.searchParams.get("subject");
 if(!subject)return NextResponse.json({subjects:SUBJECTS},{headers});
 const quiz=getQuestions(subject);
 return quiz?NextResponse.json(quiz,{headers}):NextResponse.json({error:"Choose a supported O Level subject."},{status:400,headers});
}
export async function POST(req:NextRequest){
 try {
   if(Number(req.headers.get("content-length")||0)>10000) return NextResponse.json({error:"Invalid answer payload."},{status:400,headers});
   const body=await req.json();
   if(typeof body?.subject!=="string" || (body.version!==DIAGNOSTIC_VERSION && body.version!==LEGACY_VERSION) || !body.answers || typeof body.answers!=="object" || Array.isArray(body.answers)) return NextResponse.json({error:"Invalid or expired assessment."},{status:400,headers});
   const quiz=getQuestions(body.subject,body.version);
   if(!quiz || Object.entries(body.answers).some(([id,a])=>!quiz.questions.some(q=>q.id===id)||typeof a!=="number"||!Number.isInteger(a)||a<0||a>3)) return NextResponse.json({error:"Invalid answer selection."},{status:400,headers});
   const report=scoreDiagnostic(body.subject,body.answers,body.version);
   return NextResponse.json(report,{headers});
 }catch{return NextResponse.json({error:"Unable to score this assessment."},{status:400,headers});}
}
