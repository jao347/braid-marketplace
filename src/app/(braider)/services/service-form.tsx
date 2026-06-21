import { Plus } from "lucide-react";
import { createService } from "./actions";
import { Field, Input, Textarea, Button } from "@/components/ui";

export function ServiceForm() {
  return (
    <form action={createService} className="space-y-4">
      <Field label="Title">
        <Input name="title" placeholder="e.g. Knotless box braids" required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Style">
          <Input name="styleType" placeholder="box braids, cornrows…" required />
        </Field>
        <Field label="Duration (min)">
          <Input name="durationMinutes" type="number" min={1} placeholder="180" required />
        </Field>
        <Field label="Price ($)">
          <Input name="price" type="number" min={0} step="0.01" placeholder="150.00" required />
        </Field>
      </div>
      <Field label="Description">
        <Textarea name="description" placeholder="What's included, hair requirements, etc." />
      </Field>
      <Button type="submit"><Plus className="size-4" aria-hidden /> Add service</Button>
    </form>
  );
}
