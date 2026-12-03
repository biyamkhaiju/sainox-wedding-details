import { useMemo, useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import {
  Gem, Users, CalendarHeart, PartyPopper, Network, Images, NotebookPen, Plus, Trash2, Loader2, CheckCircle2, Upload,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ADDON_PRICE, BASE_PRICE, calcTotal, formatNpr } from "@/lib/pricing";
import { Section, Field } from "./Section";
import { Divider, Lotus } from "./Ornaments";

type EventRow = { key: string; name: string; date: string; time: string; venue: string; description: string };
const newEvent = (): EventRow => ({ key: Math.random().toString(36).slice(2), name: "", date: "", time: "", venue: "", description: "" });
const EVENT_OPTIONS = ["Mehendi", "Haldi", "Sangeet", "Swayambar", "Janti", "Wedding Ceremony", "Reception", "Bratabandha"];
const MAX_FILE = 10 * 1024 * 1024;

const opt = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));
const schema = z.object({
  bride_name: z.string().trim().min(2, "Please enter the bride's full name").max(100),
  groom_name: z.string().trim().min(2, "Please enter the groom's full name").max(100),
  bride_nickname: opt(50), groom_nickname: opt(50), love_story: opt(2000),
  bride_father: opt(100), bride_mother: opt(100), groom_father: opt(100), groom_mother: opt(100), grandparents: opt(300),
  wedding_date: z.string().min(1, "Please select the wedding date"),
  wedding_time: z.string().min(1, "Please enter the wedding time"),
  venue_name: z.string().trim().min(2, "Please enter the venue name").max(150),
  venue_address: z.string().trim().min(2, "Please enter the venue address").max(300),
  maps_link: z.string().trim().url("Please paste a valid link").max(500).optional().or(z.literal("")),
  ceremony_description: opt(500), family_tree_notes: opt(2000), additional_info: opt(2000),
  contact_name: z.string().trim().min(2, "Please enter your name").max(100),
  contact_phone: z.string().trim().regex(/^[+\d][\d\s-]{6,19}$/, "Please enter a valid phone number"),
  contact_email: z.string().trim().email("Please enter a valid email").max(255).optional().or(z.literal("")),
});
type Values = z.infer<typeof schema>;
const empty: Values = {
  bride_name: "", groom_name: "", bride_nickname: "", groom_nickname: "", love_story: "",
  bride_father: "", bride_mother: "", groom_father: "", groom_mother: "", grandparents: "",
  wedding_date: "", wedding_time: "", venue_name: "", venue_address: "", maps_link: "", ceremony_description: "",
  family_tree_notes: "", additional_info: "", contact_name: "", contact_phone: "", contact_email: "",
};

function YesNo({ name, value, onChange }: { name: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div role="radiogroup" aria-label={name} className="flex gap-3">
      {[true, false].map((v) => (
        <button key={String(v)} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
          className={`min-w-20 rounded-full border px-5 py-2.5 text-sm transition-colors ${value === v ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background/60 text-foreground hover:border-primary/60"}`}>
          {v ? "Yes" : "No"}
        </button>
      ))}
    </div>
  );
}

function FilePick({ label, multiple, files, onFiles }: { label: string; multiple?: boolean; files: File[]; onFiles: (f: File[]) => void }) {
  return (
    <div>
      <label className="field flex cursor-pointer items-center gap-3">
        <Upload className="size-4 shrink-0 text-primary" />
        <span className="min-w-0 truncate text-muted-foreground">
          {files.length ? files.map((f) => f.name).join(", ") : label}
        </span>
        <input type="file" accept="image/*" multiple={multiple} className="sr-only"
          onChange={(e) => onFiles(Array.from(e.target.files ?? []))} />
      </label>
    </div>
  );
}

export function WeddingForm() {
  const [v, setV] = useState<Values>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [events, setEvents] = useState<EventRow[]>([newEvent()]);
  const [familyTree, setFamilyTree] = useState(false);
  const [gallery, setGallery] = useState(false);
  const [couplePhoto, setCouplePhoto] = useState<File[]>([]);
  const [galleryPhotos, setGalleryPhotos] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const total = useMemo(() => calcTotal({ familyTree, gallery }), [familyTree, gallery]);

  const set = (k: keyof Values) => (e: { target: { value: string } }) => setV((p) => ({ ...p, [k]: e.target.value }));
  const updEvent = (key: string, k: keyof EventRow, val: string) =>
    setEvents((es) => es.map((ev) => (ev.key === key ? { ...ev, [k]: val } : ev)));

  async function upload(id: string, f: File, prefix: string) {
    const ext = f.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${id}/${prefix}-${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("wedding-photos").upload(path, f, { contentType: f.type });
    if (error) throw error;
    return path;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(v);
    const errs: Record<string, string> = {};
    if (!parsed.success) for (const i of parsed.error.issues) errs[String(i.path[0])] ??= i.message;
    events.forEach((ev, i) => {
      const filled = ev.date || ev.time || ev.venue || ev.description;
      if (filled && !ev.name.trim()) errs[`event-${i}`] = "Please name this event";
    });
    if (gallery && galleryPhotos.length === 0) errs["gallery"] = "Please add at least one photo for your gallery";
    for (const f of [...couplePhoto, ...galleryPhotos]) {
      if (!f.type.startsWith("image/")) errs["files"] = "Only image files can be uploaded";
      if (f.size > MAX_FILE) errs["files"] = `"${f.name}" is larger than 10 MB`;
    }
    setErrors(errs);
    if (Object.keys(errs).length || !parsed.success) {
      toast.error("Please check the highlighted fields");
      document.querySelector("[data-error='true']")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    try {
      const id = crypto.randomUUID();
      const d = parsed.data;
      const couplePath = couplePhoto[0] ? await upload(id, couplePhoto[0], "couple") : null;
      const galleryPaths = gallery ? await Promise.all(galleryPhotos.map((f) => upload(id, f, "gallery"))) : [];
      const n = (s?: string) => (s && s.trim() ? s.trim() : null);
      const { error } = await supabase.from("wedding_submissions").insert({
        id, bride_name: d.bride_name, groom_name: d.groom_name,
        bride_nickname: n(d.bride_nickname), groom_nickname: n(d.groom_nickname), love_story: n(d.love_story),
        couple_photo_path: couplePath,
        bride_father: n(d.bride_father), bride_mother: n(d.bride_mother), groom_father: n(d.groom_father),
        groom_mother: n(d.groom_mother), grandparents: n(d.grandparents),
        wedding_date: d.wedding_date, wedding_time: d.wedding_time, venue_name: d.venue_name, venue_address: d.venue_address,
        maps_link: n(d.maps_link), ceremony_description: n(d.ceremony_description),
        family_tree: familyTree, family_tree_notes: familyTree ? n(d.family_tree_notes) : null,
        gallery, gallery_photo_paths: galleryPaths, additional_info: n(d.additional_info),
        contact_name: d.contact_name, contact_phone: d.contact_phone, contact_email: n(d.contact_email),
        total_price: total,
      });
      if (error) throw error;
      const rows = events.filter((ev) => ev.name.trim()).map((ev, i) => ({
        submission_id: id, position: i, event_name: ev.name.trim().slice(0, 100),
        event_date: ev.date || null, event_time: n(ev.time), venue: n(ev.venue.slice(0, 150)), description: n(ev.description.slice(0, 500)),
      }));
      if (rows.length) {
        const { error: evErr } = await supabase.from("wedding_events").insert(rows);
        if (evErr) throw evErr;
      }
      setDone(true);
      toast.success("Your wedding details have been submitted!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      toast.error("We couldn't submit your details. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-10 text-center shadow-soft sm:p-14">
        <CheckCircle2 className="mx-auto size-14 text-primary" strokeWidth={1.3} />
        <h2 className="mt-6 font-script text-5xl text-primary">Thank you!</h2>
        <p className="mt-4 text-muted-foreground">
          We've received the details for {v.bride_name} &amp; {v.groom_name}. Our team will be in touch soon to craft your invitation.
        </p>
        <p className="mt-6 font-serif text-2xl text-primary">Total: {formatNpr(total)}</p>
        <div className="mt-8"><Divider /></div>
      </div>
    );
  }

  const err = (k: string) => errors[k];
  const grid = "grid gap-x-8 gap-y-7 md:grid-cols-2";

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-14 sm:space-y-20">
      <Section n={1} title="Bride & Groom Details" subtitle="Tell us about the beautiful couple." icon={Gem}>
        <div className={grid}>
          <Field label="Bride's Full Name" required error={err("bride_name")}>
            <input data-error={!!err("bride_name")} className="field" placeholder="e.g. Priya Sharma" value={v.bride_name} onChange={set("bride_name")} />
          </Field>
          <Field label="Groom's Full Name" required error={err("groom_name")}>
            <input data-error={!!err("groom_name")} className="field" placeholder="e.g. Aarav Shrestha" value={v.groom_name} onChange={set("groom_name")} />
          </Field>
          <Field label="Bride's Nickname" optional><input className="field" placeholder="e.g. Pihu" value={v.bride_nickname} onChange={set("bride_nickname")} /></Field>
          <Field label="Groom's Nickname" optional><input className="field" placeholder="e.g. Aaru" value={v.groom_nickname} onChange={set("groom_nickname")} /></Field>
          <Field label="Couple's Photo" optional error={err("files")}>
            <FilePick label="Choose a photo" files={couplePhoto} onFiles={setCouplePhoto} />
          </Field>
          <Field label="Love Story / Short Introduction" optional>
            <textarea className="field min-h-28" placeholder="Tell us your story…" value={v.love_story} onChange={set("love_story")} />
          </Field>
        </div>
      </Section>

      <Section n={2} title="Family Details" subtitle="Share your family information." icon={Users}>
        <div className={grid}>
          <Field label="Bride's Father's Name"><input className="field" placeholder="e.g. Ramesh Sharma" value={v.bride_father} onChange={set("bride_father")} /></Field>
          <Field label="Bride's Mother's Name"><input className="field" placeholder="e.g. Sita Sharma" value={v.bride_mother} onChange={set("bride_mother")} /></Field>
          <Field label="Groom's Father's Name"><input className="field" placeholder="e.g. Mahesh Shrestha" value={v.groom_father} onChange={set("groom_father")} /></Field>
          <Field label="Groom's Mother's Name"><input className="field" placeholder="e.g. Kamala Shrestha" value={v.groom_mother} onChange={set("groom_mother")} /></Field>
          <Field label="Grandparents' Names" optional><input className="field" placeholder="e.g. Dadi & Daju, Ba & Ama" value={v.grandparents} onChange={set("grandparents")} /></Field>
        </div>
      </Section>

      <Section n={3} title="Wedding Details" subtitle="Provide the essential details of your wedding." icon={CalendarHeart}>
        <div className={grid}>
          <Field label="Wedding Date" required error={err("wedding_date")}>
            <input data-error={!!err("wedding_date")} type="date" className="field" value={v.wedding_date} onChange={set("wedding_date")} />
          </Field>
          <Field label="Wedding Time" required error={err("wedding_time")}>
            <input data-error={!!err("wedding_time")} type="time" className="field" value={v.wedding_time} onChange={set("wedding_time")} />
          </Field>
          <Field label="Venue Name" required error={err("venue_name")}>
            <input data-error={!!err("venue_name")} className="field" placeholder="e.g. The Grand Palace" value={v.venue_name} onChange={set("venue_name")} />
          </Field>
          <Field label="Venue Address" required error={err("venue_address")}>
            <input data-error={!!err("venue_address")} className="field" placeholder="e.g. Kathmandu, Nepal" value={v.venue_address} onChange={set("venue_address")} />
          </Field>
          <Field label="Google Maps Link" optional error={err("maps_link")}>
            <input data-error={!!err("maps_link")} type="url" className="field" placeholder="Paste location link here…" value={v.maps_link} onChange={set("maps_link")} />
          </Field>
          <Field label="Ceremony Description" optional>
            <input className="field" placeholder="e.g. Traditional Hindu Ceremony…" value={v.ceremony_description} onChange={set("ceremony_description")} />
          </Field>
        </div>
      </Section>

      <Section n={4} title="Wedding Events" subtitle="Add the events you would like to include." icon={PartyPopper}
        action={
          <button type="button" onClick={() => setEvents((es) => [...es, newEvent()])}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-background/70 px-4 py-2 text-sm text-primary transition-colors hover:bg-secondary">
            <Plus className="size-4" /> Add Event
          </button>
        }>
        <datalist id="event-options">{EVENT_OPTIONS.map((o) => <option key={o} value={o} />)}</datalist>
        <div className="space-y-6">
          {events.map((ev, i) => (
            <div key={ev.key} className="rounded-2xl border border-border/80 bg-background/50 p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-serif text-lg text-primary">Event {i + 1}</span>
                {events.length > 1 && (
                  <button type="button" aria-label={`Remove event ${i + 1}`} onClick={() => setEvents((es) => es.filter((x) => x.key !== ev.key))}
                    className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-destructive">
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Event Name" error={err(`event-${i}`)}>
                  <input data-error={!!err(`event-${i}`)} list="event-options" className="field" placeholder="e.g. Mehendi" value={ev.name} onChange={(e) => updEvent(ev.key, "name", e.target.value)} />
                </Field>
                <Field label="Date"><input type="date" className="field" value={ev.date} onChange={(e) => updEvent(ev.key, "date", e.target.value)} /></Field>
                <Field label="Time"><input type="time" className="field" value={ev.time} onChange={(e) => updEvent(ev.key, "time", e.target.value)} /></Field>
                <Field label="Venue"><input className="field" placeholder="e.g. Banquet Hall" value={ev.venue} onChange={(e) => updEvent(ev.key, "venue", e.target.value)} /></Field>
                <Field label="Description" optional className="sm:col-span-2 lg:col-span-4">
                  <input className="field" placeholder="Short description…" value={ev.description} onChange={(e) => updEvent(ev.key, "description", e.target.value)} />
                </Field>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section n={5} title="Family Tree Page" subtitle={`Would you like a dedicated family tree page? (+ ${formatNpr(ADDON_PRICE)})`} icon={Network}
        action={<YesNo name="Family tree page" value={familyTree} onChange={setFamilyTree} />}>
        {familyTree && (
          <Field label="Family members to include" optional>
            <textarea className="field min-h-28" placeholder="List the names and relations you'd like on the tree…" value={v.family_tree_notes} onChange={set("family_tree_notes")} />
          </Field>
        )}
      </Section>

      <Section n={6} title="Wedding Gallery" subtitle={`Would you like a separate wedding gallery page? (+ ${formatNpr(ADDON_PRICE)})`} icon={Images}
        action={<YesNo name="Wedding gallery page" value={gallery} onChange={setGallery} />}>
        {gallery && (
          <div data-error={!!err("gallery")}>
            <Field label="Gallery Photos" required error={err("gallery")}>
              <FilePick label="Choose photos (you can select several)" multiple files={galleryPhotos} onFiles={setGalleryPhotos} />
            </Field>
          </div>
        )}
      </Section>

      <Section n={7} title="Additional Information" subtitle="Any extra details or special requests? And how can we reach you?" icon={NotebookPen}>
        <div className={grid}>
          <Field label="Your Name" required error={err("contact_name")}>
            <input data-error={!!err("contact_name")} className="field" placeholder="e.g. Priya Sharma" value={v.contact_name} onChange={set("contact_name")} />
          </Field>
          <Field label="Phone / WhatsApp" required error={err("contact_phone")}>
            <input data-error={!!err("contact_phone")} type="tel" className="field" placeholder="e.g. +977 98XXXXXXXX" value={v.contact_phone} onChange={set("contact_phone")} />
          </Field>
          <Field label="Email" optional error={err("contact_email")}>
            <input data-error={!!err("contact_email")} type="email" className="field" placeholder="e.g. priya@example.com" value={v.contact_email} onChange={set("contact_email")} />
          </Field>
          <Field label="Special Requests" optional className="md:col-span-2">
            <textarea className="field min-h-32" placeholder="Write here…" value={v.additional_info} onChange={set("additional_info")} />
          </Field>
        </div>
      </Section>

      <div className="mx-auto max-w-xl rounded-3xl border border-gold/40 bg-card p-8 text-center shadow-soft sm:p-10">
        <Lotus className="mx-auto h-8 w-12 text-gold" />
        <p className="mt-3 text-xs uppercase tracking-[0.3em] text-muted-foreground">Your Package</p>
        <dl className="mt-6 space-y-3 text-left">
          <div className="flex justify-between gap-4"><dt>Standard invitation</dt><dd>{formatNpr(BASE_PRICE)}</dd></div>
          {familyTree && <div className="flex justify-between gap-4"><dt>Family Tree Page</dt><dd>+ {formatNpr(ADDON_PRICE)}</dd></div>}
          {gallery && <div className="flex justify-between gap-4"><dt>Wedding Gallery</dt><dd>+ {formatNpr(ADDON_PRICE)}</dd></div>}
          <div className="flex justify-between gap-4 border-t border-border pt-4 font-serif text-2xl font-semibold text-primary">
            <dt>Total</dt><dd data-testid="total-price">{formatNpr(total)}</dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-col items-center gap-6 pb-6">
        <button type="submit" disabled={submitting}
          className="inline-flex min-w-64 items-center justify-center gap-3 rounded-full bg-primary px-12 py-4 font-serif text-2xl text-primary-foreground shadow-soft transition-transform hover:scale-[1.02] disabled:opacity-70">
          {submitting ? <><Loader2 className="size-5 animate-spin" /> Submitting…</> : "Submit"}
        </button>
        <Divider />
        <p className="font-serif text-lg italic text-primary/80">A new chapter begins…</p>
      </div>
    </form>
  );
}
