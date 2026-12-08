import { ImagePlus, Mic } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Photo } from "@/components/site/ui";
import type {
  MediaInfo,
  Ministry,
  MinistryEvent,
  Programme,
  Testimony,
  Word,
} from "@/content/types";
import { uid, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { currentWord, mondayOf } from "@/lib/words";
import { eventReminderFn } from "@/server-fns/admin";
import { btnClass } from "@/components/site/ui";
import { audioPeaks, downloadCsv, Empty, inputClass, Panel, Toggle, uploadFile } from "./kit";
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
        audio: "",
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
      extra={(v) => (
        <AudioSlot
          purpose="testimony"
          title="Recording"
          current={v.audio}
          onUploaded={(audio, seconds) =>
            update("testimonies", (list) =>
              list.map((x) => (x.id === v.id ? { ...x, audio, seconds: Math.round(seconds) } : x)),
            )
          }
        />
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
        capacity: null,
        published: true,
        going: 0,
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
        { key: "published", label: "Published", type: "toggle" },
      ]}
      extra={(e) => (
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="display-3">
              RSVPs: {e.going} {e.capacity ? `of ${e.capacity} places` : "guests"}
            </h2>
            <span className="flex flex-wrap gap-2">
              <button
                type="button"
                className={btnClass("outline", "min-h-11 px-4.5")}
                disabled={e.rsvps.length === 0}
                onClick={() =>
                  eventReminderFn({ data: { id: e.id } }).then(
                    (r) =>
                      toast.success(
                        `Reminder sent to ${r.sent} ${r.sent === 1 ? "person" : "people"}.`,
                      ),
                    (err: Error) => toast.error(err.message),
                  )
                }
              >
                Send reminder
              </button>
              <button
                type="button"
                className="text-link min-h-11 px-2 font-medium underline underline-offset-4"
                onClick={() => void downloadCsv("rsvps", e.id)}
              >
                Export CSV
              </button>
            </span>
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
          audio: "",
        })}
        fields={[
          { key: "word", label: "Kinyarwanda word" },
          { key: "say", label: "How to say it" },
          { key: "meaning", label: "Meaning in English" },
          { key: "verse", label: "Verse", type: "area" },
          { key: "reference", label: "Reference" },
        ]}
        extra={(w) => (
          <AudioSlot
            purpose="word"
            title="Pronunciation recording"
            current={w.audio}
            onUploaded={(audio) =>
              update("words", (list) => list.map((x) => (x.id === w.id ? { ...x, audio } : x)))
            }
          />
        )}
      />
    </div>
  );
}

export function Gallery() {
  const { content, update } = useStore();
  const [busy, setBusy] = useState(false);
  const { gallery, albums, media } = content;
  const set = (id: string, change: Partial<(typeof gallery)[number]>) =>
    update("gallery", (list) => list.map((g) => (g.id === id ? { ...g, ...change } : g)));
  const setMedia = (slug: string, change: Partial<MediaInfo>) =>
    update("media", (all) => {
      const m = all[slug];
      return m ? { ...all, [slug]: { ...m, ...change } } : all;
    });

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    // Read the list now: the input is cleared as soon as this function yields.
    const chosen = Array.from(files).slice(0, 20);
    setBusy(true);
    let added = 0;
    for (const file of chosen) {
      try {
        const info = await uploadFile("gallery", file, { alt: file.name.replace(/\.\w+$/, "") });
        update("media", (all) => ({ ...all, [info.slug]: info }));
        update("gallery", (list) => [
          {
            id: uid(),
            photo: info.slug,
            caption: file.name.replace(/\.\w+$/, ""),
            album: albums[0]?.id ?? "community",
            crop: "card",
            childConsent: false,
            hidden: true,
          },
          ...list,
        ]);
        added++;
      } catch (error) {
        toast.error(`${file.name}: ${error instanceof Error ? error.message : "not uploaded"}`);
      }
    }
    setBusy(false);
    if (added)
      toast.success(
        "Uploaded. Each photo stays hidden until you confirm consent and switch on “Show on site”.",
      );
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
            {busy ? "Uploading and cleaning photos…" : "Drop photos here, or choose files"}
          </span>
          <span className="text-muted-foreground text-sm">
            JPEG, PNG or WebP, up to 12 MB each. Location data (EXIF) is removed automatically.
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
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
        {gallery.map((g) => {
          const m = media[g.photo];
          const blocked = Boolean(m?.showsMinors && !m.childConsent);
          return (
            <li key={g.id} className="bg-card overflow-hidden rounded-[1.25rem]">
              <Photo
                name={g.photo}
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
                {m && (
                  <>
                    <input
                      aria-label={`Description for screen readers (English): ${g.caption}`}
                      placeholder="Alt text (English)"
                      value={m.alt}
                      onChange={(e) => setMedia(m.slug, { alt: e.target.value })}
                      className={inputClass}
                    />
                    <input
                      lang="rw"
                      aria-label={`Description for screen readers (Kinyarwanda): ${g.caption}`}
                      placeholder="Alt text (Kinyarwanda)"
                      value={m.altRw}
                      onChange={(e) => setMedia(m.slug, { altRw: e.target.value })}
                      className={inputClass}
                    />
                    <input
                      aria-label={`Photographer or credit: ${g.caption}`}
                      placeholder="Credit"
                      value={m.credit}
                      onChange={(e) => setMedia(m.slug, { credit: e.target.value })}
                      className={inputClass}
                    />
                  </>
                )}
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
                  label="Everyone shown has consented"
                  checked={g.childConsent}
                  onChange={(childConsent) => set(g.id, { childConsent })}
                />
                {m && (
                  <>
                    <Toggle
                      label="Shows a child (under 18)"
                      checked={m.showsMinors}
                      onChange={(showsMinors) => setMedia(m.slug, { showsMinors })}
                    />
                    {m.showsMinors && (
                      <Toggle
                        label="Parent or guardian's written consent is on file"
                        checked={m.childConsent}
                        onChange={(childConsent) => setMedia(m.slug, { childConsent })}
                      />
                    )}
                  </>
                )}
                <div className="flex items-center justify-between">
                  <Toggle
                    label="Show on site"
                    checked={!g.hidden}
                    onChange={(on) => {
                      if (on && blocked) {
                        toast.error(
                          "Record the parent's or guardian's consent before showing this photo.",
                        );
                        return;
                      }
                      set(g.id, { hidden: !on });
                    }}
                  />
                  <button
                    type="button"
                    className="text-destructive min-h-11 px-1 font-medium"
                    onClick={() => update("gallery", (l) => l.filter((x) => x.id !== g.id))}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Upload a recording: the browser measures it and draws its waveform, the server stores it. */
function AudioSlot({
  purpose,
  title,
  current,
  onUploaded,
}: {
  purpose: "testimony" | "word";
  title: string;
  current: string;
  onUploaded: (slug: string, seconds: number) => void;
}) {
  const { content, update } = useStore();
  const [busy, setBusy] = useState(false);
  const audio = current ? content.media[current] : undefined;
  const choose = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      let shape: { peaks: number[]; seconds: number } | null = null;
      try {
        shape = await audioPeaks(file);
      } catch {
        // Some formats cannot be decoded here; the player then draws a gentle default arc.
      }
      const info = await uploadFile(purpose, file, {
        alt: title,
        ...(shape ? { peaks: shape.peaks, seconds: shape.seconds } : {}),
      });
      update("media", (all) => ({ ...all, [info.slug]: info }));
      onUploaded(info.slug, shape?.seconds ?? 0);
      toast.success("Recording uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The upload failed.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Panel>
      <h2 className="display-3">{title}</h2>
      {audio ? (
        <audio controls preload="none" src={audio.src} className="mt-4 w-full">
          <track kind="captions" />
        </audio>
      ) : (
        <p className="text-muted-foreground mt-2">
          No recording yet. The site shows the transcript only.
        </p>
      )}
      <label className={btnClass("outline", "has-focus-visible:outline-gold mt-4 cursor-pointer")}>
        <Mic className="size-4.5" aria-hidden />{" "}
        {busy ? "Uploading…" : audio ? "Replace the recording" : "Upload a recording"}
        <input
          type="file"
          accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/ogg"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            void choose(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      <p className="text-muted-foreground mt-2 text-sm">MP3, M4A, WAV or OGG, up to 40 MB.</p>
    </Panel>
  );
}
