import { createService } from "./actions";

export function ServiceForm() {
  return (
    <form action={createService} className="space-y-2 border p-4">
      <input name="title" placeholder="Title (e.g. Knotless box braids)" required className="w-full border p-2" />
      <input name="styleType" placeholder="Style (box braids, cornrows, locs...)" required className="w-full border p-2" />
      <input name="durationMinutes" type="number" min={1} placeholder="Duration (min)" required className="w-full border p-2" />
      <input name="price" type="number" min={0} step="0.01" placeholder="Price" required className="w-full border p-2" />
      <textarea name="description" placeholder="Description" className="w-full border p-2" />
      <button className="bg-black px-4 py-2 text-white">Add service</button>
    </form>
  );
}
