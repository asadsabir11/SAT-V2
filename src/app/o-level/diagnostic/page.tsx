import type { Metadata } from "next";
import { OLevelDiagnostic } from "./OLevelDiagnostic";
export const metadata:Metadata={
 title:"Free O Level Subject Diagnostics",
 description:"Choose one of eight Cambridge O Level subjects. Answer 20 original tiered practice questions and receive an objective topic-by-topic report.",
 alternates:{canonical:"/o-level/diagnostic"}
};
export default function Page(){return <OLevelDiagnostic/>}
