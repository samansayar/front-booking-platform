import { Progress } from "@/components/ui/progress";

export function UploadProgress({ progress }: { progress: number }) {
  return (
    <div className="mt-3 w-full">
      <Progress value={progress} />
    </div>
  );
}
