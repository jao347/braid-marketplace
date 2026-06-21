import { updateBraiderProfile, uploadPortfolioImage } from "./actions";

export function ProfileForm({ initial }: { initial: { bio: string; location: string; yearsExperience: number } }) {
  return (
    <div className="space-y-6">
      <form action={updateBraiderProfile} className="space-y-3">
        <textarea name="bio" defaultValue={initial.bio} placeholder="Bio" className="w-full border p-2" />
        <input name="location" defaultValue={initial.location} placeholder="Location" className="w-full border p-2" />
        <input name="yearsExperience" type="number" min={0} defaultValue={initial.yearsExperience} className="w-full border p-2" />
        <button className="bg-black px-4 py-2 text-white">Save profile</button>
      </form>
      <form action={uploadPortfolioImage} className="space-y-2">
        <input name="file" type="file" accept="image/*" required />
        <button className="border px-4 py-2">Upload portfolio photo</button>
      </form>
    </div>
  );
}
