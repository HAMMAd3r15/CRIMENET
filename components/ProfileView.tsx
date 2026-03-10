import { ProfileData } from "@/types/profile";
import { HeroCard } from "./HeroCard";
import { SectionCard } from "./SectionCard";
import { BloodDrip } from "./BloodDrip";

export function ProfileView({ data }: { data: ProfileData }) {
  const sections = [
    { id: "origin", title: "ORIGIN", fileNumber: "FILE-001", content: data.origin, watermark: "CLASSIFIED", borderColor: "#6B0000" },
    { id: "firstCrime", title: "FIRST STRIKE", fileNumber: "FILE-002", content: data.firstCrime, watermark: "EVIDENCE", borderColor: "#8B0000" },
    { id: "pattern", title: "M.O. / PATTERN", fileNumber: "FILE-003", content: data.pattern, watermark: "REDACTED", borderColor: "#9B0000" },
    { id: "investigation", title: "INVESTIGATION", fileNumber: "FILE-004", content: data.investigation, watermark: "RESTRICTED", borderColor: "#7B0000" },
    { id: "capture", title: "CAPTURE", fileNumber: "FILE-005", content: data.capture, watermark: "EYES ONLY", borderColor: "#8B1010" },
    { id: "end", title: "THE END", fileNumber: "FILE-006", content: data.end, watermark: "TERMINAL", borderColor: "#5B0000" },
    { id: "legacy", title: "LEGACY", fileNumber: "FILE-007", content: data.legacy, watermark: "PUBLIC RECORD", borderColor: "#8B2000" }
  ].filter(s => !!s.content);

  return (
    <div className="w-full flex flex-col items-center pb-20 mt-12 px-4 md:px-0">
      <HeroCard data={data} />
      
      <div className="w-full max-w-[1000px] mt-16 mb-12">
        <BloodDrip />
      </div>

      <div className="w-full flex flex-col items-center relative z-10 px-0 md:px-4">
        {sections.map((sec, idx) => (
          <SectionCard 
            key={sec.id}
            title={sec.title}
            fileNumber={sec.fileNumber}
            content={sec.content}
            watermark={sec.watermark}
            borderColor={sec.borderColor}
            delay={idx * 0.15}
          />
        ))}
      </div>
    </div>
  );
}
