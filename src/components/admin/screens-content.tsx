import { ImagePlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Photo } from "@/components/site/ui";
import type { Ministry, MinistryEvent, Programme, Testimony, Word } from "@/content/types";
import { uid, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { currentWord, mondayOf } from "@/lib/words";
import { downloadCsv, Empty, inputClass, Panel, shrinkImage, Toggle } from "./kit";
import { RecordEditor } from "./record-editor";

const byId = (x: { id: string }) => x.id;
const live = (x: { published: boolean }) => (x.published ? "Published" : "Hidden");

export function Programmes() {
  const { content, update } = useStore();
  return (
    <RecordEditor<Programme>
      items={content.programmes}
      onChange={(v) => update("programmes", () => v)}
      idOf={(p) => p.slug}
      titleOf={(p) => p.title}
      noteOf={live}
      preview={(p) => `/programmes/${p.slug}`}
      fields={[
        { key: "title", label: "Title", translate: true },
        { key: "summary", label: "Short summary", type: "area" },
        { key: "intro", label: "Text", type: "lines" },
        { key: "activities", label: "What we do", type: "lines" },
        { key: "photo", label: "Cover photo", type: "photo" },
        { key: "stats", label: "Numbers", type: "stats" },
        { key: "draft", label: "Show the “draft, to confirm” label", type: "toggle" },
        { key: "published", label: "Published", type: "toggle" },
      ]}
    />
  );
}

export function Ministries() {
  const { content, update } = useStore();
  return (
    <RecordEditor<Ministry>
      items={content.ministries}
      onChange={(v) => update("ministries", () => v)}
      idOf={byId}
      titleOf={(m) => m.title}
      noteOf={live}
      preview="/ministries"
      blank={() => ({
        id: uid(),
        title: "New ministry",
        titleRw: "",
        purpose: ["[PURPOSE]"],
        activities: ["[ACTIVITY]"],
        meets: "[MEETING TIME TO CONFIRM]",
        contact: "[CONTACT PERSON]",
        photo: "hands-open-prayer",
        published: false,
      })}
      fields={[
        { key: "title", label: "Title", translate: true },
        { key: "titleRw", label: "Kinyarwanda title beside it" },
        { key: "purpose", label: "Purpose", type: "lines" },
        { key: "activities", label: "Activities", type: "lines" },
        { key: "meets", label: "When it meets" },
        { key: "contact", label: "Contact person" },
        { key: "photo", label: "Photo", type: "photo" },
        { key: "published", label: "Published", type: "toggle" },
      ]}
    />
  );
}

export function Testimonies() {
  const { content, update } = useStore();
  return (
    <RecordEditor<Testimony>
      items={content.testimonies}
      onChange={(v) => update("testimonies", () => v)}
      idOf={byId}
      titleOf={(v) => v.title}
      noteOf={live}
      preview="/"
      problem={(v) =>
        v.published &&
        !v.consent &&
        "Confirm the speaker's written consent first, or save it unpublished."
      }
      blank={() => ({
        id: uid(),
        speaker: "Anonymous",
        topic: "Faith",
        title: "New testimony",
        transcript: "[TRANSCRIPT]",
        seconds: 60,
        photo: "silhouette-prayer",
        consent: false,
        published: false,
      })}
      fields={[
        { key: "title", label: "Title" },
        { key: "speaker", label: "Speaker, or Anonymous" },
        { key: "topic", label: "Topic" },
        { key: "transcript", label: "Transcript", type: "area" },
        { key: "photo", label: "Portrait", type: "photo" },
        { key: "consent", label: "The speaker has given written consent", type: "toggle" },
        { key: "published", label: "Published", type: "toggle" },
      ]}
      extra={() => (
        <Panel>
          <h2 className="display-3">Recording</h2>
          <p className="text-muted-foreground mt-2">
            [AUDIO TO UPLOAD] Recordings need file storage, which arrives with the backend. The site
            shows a silent preview until then.
          </p>
        </Panel>
      )}
    />
  );
}

export function Events() {
  const { content, update } = useStore();
  return (
    <RecordEditor<MinistryEvent>
      items={content.events}
      onChange={(v) => update("events", () => v)}
      idOf={byId}
      titleOf={(e) => e.title}
      noteOf={(e) => (e.date ? e.date.slice(0, 10) : "Date to confirm")}
      preview={(e) => `/events/${e.id}`}
      blank={() => ({
        id: uid(),
        title: "New event",
        tag: "Worship",
        date: null,
        place: "Yarrabilba QLD [VENUE TO CONFIRM]",
        summary: "[SHORT SUMMARY]",
        details: ["[WHAT TO EXPECT]"],
        photo: "community-meeting",
        featured: false,
        rsvps: [],
      })}
      fields={[
        { key: "title", label: "Title", translate: true },
        {
          key: "tag",
          label: "Category",
          type: "select",
          options: ["Worship", "Outreach", "Youth", "Programmes", "Assembly"],
        },
        { key: "date", label: "Date and time", type: "date" },
        { key: "place", label: "Place" },
        { key: "summary", label: "Summary", type: "area" },
        { key: "details", label: "What to expect", type: "lines" },
        { key: "photo", label: "Photo", type: "photo" },
        { key: "featured", label: "Feature as the next gathering", type: "toggle" },
      ]}
      extra={(e) => (
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="display-3">RSVPs: {e.rsvps.reduce((s, r) => s + r.guests, 0)} guests</h2>
            <button
              type="button"
              className="text-link min-h-11 px-2 font-medium underline underline-offset-4"
              onClick={() =>
                downloadCsv(`rsvps-${e.id}`, [
                  ["Name", "Email", "Guests"],
                  ...e.rsvps.map((r) => [r.name, r.email, r.guests]),
                ])
              }
            >
              Export CSV
            </button>
          </div>
          {e.rsvps.length ? (
            <ul className="mt-3">
              {e.rsvps.map((r) => (
                <li
                  key={r.id}
                  className="border-border flex flex-wrap gap-x-4 border-t py-2.5 text-[.9375rem]"
                >
                  <span className="min-w-40 font-medium">{r.name}</span>
                  <span className="text-muted-foreground">{r.email}</span>
                  <span className="ml-auto">{r.guests}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No RSVPs yet.</Empty>
          )}
        </Panel>
      )}
    />
  );
}

export function Words() {
  const { content, update } = useStore();
  const now = currentWord(content.words);
  const monday = new Date(`${mondayOf(new Date())}T12:00`);
  const weeks = Array.from({ length: 8 }, (_, i) =>
    mondayOf(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i * 7)),
  );
  const assign = (week: string, id: string) =>
    update("words", (list) =>
      list.map((w) => (w.id === id ? { ...w, week } : w.week === week ? { ...w, week: "" } : w)),
    );

  return (
    <div className="grid grid-cols-1 gap-4">
      <Panel>
        <h2 className="display-3">Calendar</h2>
        <p className="text-muted-foreground mt-1">On the site now: {now?.word}</p>
        <ol className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {weeks.map((week, i) => {
            const word = content.words.find((w) => w.week === week);
            return (
              <li
                key={week}
                className={cn(
                  "rounded-2xl p-4",
                  word ? "bg-band" : "border-border border border-dashed",
                )}
              >
                <p className="text-sm">
                  {i === 0
                    ? "This week"
                    : new Date(`${week}T12:00`).toLocaleDateString("en-AU", {
                        day: "numeric",
                        month: "long",
                      })}
                </p>
                <p className="font-display text-link mt-2 h-8 truncate text-xl" lang="rw">
                  {word?.word}
                </p>
                <select
                  aria-label={`Word for the week of ${week}`}
                  value={word?.id ?? ""}
                  onChange={(e) => assign(week, e.target.value)}
                  className={cn(inputClass, "mt-2")}
                >
                  <option value="">Not scheduled</option>
                  {content.words.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.word}
                    </option>
                  ))}
                </select>
              </li>
            );
          })}
        </ol>
      </Panel>
      <RecordEditor<Word>
        items={content.words}
        onChange={(v) => update("words", () => v)}
        idOf={byId}
        titleOf={(w) => w.word}
        noteOf={(w) => w.meaning}
        preview="/display"
        blank={() => ({
          id: uid(),
          word: "Ijambo",
          say: "[PRONUNCIATION]",
          meaning: "[MEANING]",
          verse: "[VERSE]",
          reference: "[REFERENCE]",
          week: "",
        })}
        fields={[
          { key: "word", label: "Kinyarwanda word" },
          { key: "say", label: "How to say it" },
          { key: "meaning", label: "Meaning in English" },
          { key: "verse", label: "Verse", type: "area" },
          { key: "reference", label: "Reference" },
        ]}
      />
    </div>
  );
}

export function Gallery() {
  const { content, update } = useStore();
  const [busy, setBusy] = useState(false);
  const { gallery, albums } = content;
  const bytes = gallery.reduce((s, g) => s + (g.src?.length ?? 0), 0);
  const set = (id: string, change: Partial<(typeof gallery)[number]>) =>
    update("gallery", (list) => list.map((g) => (g.id === id ? { ...g, ...change } : g)));

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    // Read the list now: the input is cleared as soon as this function yields.
    const chosen = Array.from(files).slice(0, 8);
    setBusy(true);
    let added = 0;
    for (const file of chosen) {
      try {
        const src = await shrinkImage(file, 900);
        update("gallery", (list) => [
          {
            id: uid(),
            photo: "hands-open-prayer",
            src,
            caption: file.name.replace(/\.\w+$/, ""),
            album: albums[0]?.id ?? "community",
            crop: "card",
            childConsent: false,
            hidden: false,
          },
          ...list,
        ]);
        added++;
      } catch {
        toast.error(`${file.name} could not be read as a picture.`);
      }
    }
    setBusy(false);
    if (added) toast.success("Added. Confirm consent on each photo to show it on the site.");
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <Panel>
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void upload(e.dataTransfer.files);
          }}
          className="border-primary/50 hover:bg-tint has-focus-visible:outline-gold flex min-h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center has-focus-visible:outline-2"
        >
          <ImagePlus className="text-link size-8" strokeWidth={1.5} aria-hidden />
          <span className="font-medium">
            {busy ? "Preparing photos…" : "Drop photos here, or choose files"}
          </span>
          <span className="text-muted-foreground text-sm">
            About {(bytes / 1_000_000).toFixed(1)} of 5 MB used in this browser
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => {
              void upload(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </Panel>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {gallery.map((g) => (
          <li key={g.id} className="bg-card overflow-hidden rounded-[1.25rem]">
            <Photo
              name={g.photo}
              src={g.src}
              decorative
              className={cn("aspect-[1.4]", (g.hidden || !g.childConsent) && "opacity-40")}
              sizes="320px"
            />
            <div className="grid gap-2 p-4">
              <input
                aria-label="Caption"
                value={g.caption}
                onChange={(e) => set(g.id, { caption: e.target.value })}
                className={inputClass}
              />
              <select
                aria-label={`Album for ${g.caption}`}
                value={g.album}
                onChange={(e) => set(g.id, { album: e.target.value })}
                className={inputClass}
              >
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
              <Toggle
                label="Consent confirmed"
                checked={g.childConsent}
                onChange={(childConsent) => set(g.id, { childConsent })}
              />
              <div className="flex items-center justify-between">
                <Toggle
                  label="Show on site"
                  checked={!g.hidden}
                  onChange={(on) => set(g.id, { hidden: !on })}
                />
                {g.src && (
                  <button
                    type="button"
                    className="text-destructive min-h-11 px-1 font-medium"
                    onClick={() => update("gallery", (l) => l.filter((x) => x.id !== g.id))}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
