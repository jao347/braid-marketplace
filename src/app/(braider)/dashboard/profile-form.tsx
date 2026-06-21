import { Upload } from "lucide-react";
import { updateBraiderProfile, uploadPortfolioImage } from "./actions";
import { Field, Input, Textarea, Button } from "@/components/ui";

export function ProfileForm({
  initial,
  portfolioUrls,
}: {
  initial: { bio: string; location: string; yearsExperience: number };
  portfolioUrls: string[];
}) {
  return (
    <div className="space-y-8">
      <form action={updateBraiderProfile} className="space-y-4">
        <Field label="Bio">
          <Textarea name="bio" defaultValue={initial.bio} placeholder="Tell clients about your work and specialties…" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Location">
            <Input name="location" defaultValue={initial.location} placeholder="City / neighborhood" />
          </Field>
          <Field label="Years of experience">
            <Input name="yearsExperience" type="number" min={0} defaultValue={initial.yearsExperience} />
          </Field>
        </div>
        <Button type="submit">Save profile</Button>
      </form>

      <div className="border-t border-line pt-6">
        <h2 className="text-sm font-medium">Portfolio</h2>
        {portfolioUrls.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {portfolioUrls.map((u) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={u} src={u} alt="" className="aspect-square w-full rounded-[var(--radius)] object-cover ring-1 ring-line" />
            ))}
          </div>
        )}
        <form action={uploadPortfolioImage} className="mt-4 flex flex-wrap items-center gap-3">
          <input
            name="file"
            type="file"
            accept="image/*"
            required
            className="text-sm text-muted file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary-soft file:px-3 file:py-2 file:text-sm file:font-medium file:text-primary"
          />
          <Button type="submit" variant="secondary"><Upload className="size-4" aria-hidden /> Upload photo</Button>
        </form>
      </div>
    </div>
  );
}
