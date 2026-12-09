import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { btnClass, Fact } from "@/components/site/ui";
import type { ApplicationStage, Assembly, Leader, Prayer, PrayerStatus } from "@/content/types";
import { uid, useStore } from "@/lib/store";
import {
  assemblyInvitationsFn,
  auditFn,
  inviteUserFn,
  moveApplicationFn,
  newsletterFn,
  replyFn,
  updateUserFn,
} from "@/server-fns/admin";
import { cn } from "@/lib/utils";
import {
  downloadCsv,
  Empty,
  inputClass,
  Label,
  Panel,
  rowCard,
  rowList,
  Tabs,
  Toggle,
  uploadFile,
} from "./kit";
import { ROLE_KEYS, roleName } from "./nav";
import { RecordEditor } from "./record-editor";

const byId = (x: { id: string }) => x.id;
const link = "text-link min-h-11 px-2 font-medium underline underline-offset-4";

export function Prayers() {
  const { content, update } = useStore();
  const [tab, setTab] = useState<PrayerStatus>("pending");
  const [editing, setEditing] = useState("");
  const count = (s: PrayerStatus) => content.prayers.filter((p) => p.status === s).length;
  const set = (id: string, change: Partial<Prayer>) =>
    update("prayers", (l) => l.map((p) => (p.id === id ? { ...p, ...change } : p)));
  const move = (p: Prayer, status: PrayerStatus, said: string) => {
    set(p.id, { status });
    toast(said, { action: { label: "Undo", onClick: () => set(p.id, { status: p.status }) } });
  };
  const shown = content.prayers.filter((p) => p.status === tab);
  const small = (variant: "primary" | "gold" | "outline") => btnClass(variant, "min-h-11 px-4.5");

  return (
    <>
      <Tabs
        label="Prayer status"
        value={tab}
        onChange={setTab}
        tabs={(
          [
            ["pending", "Pending"],
            ["public", "Public"],
            ["private", "Private"],
            ["answered", "Answered"],
            ["hidden", "Hidden"],
          ] as const
        ).map(([key, label]) => ({ key, label: `${label} (${count(key)})` }))}
      />
      {tab === "private" && (
        <p className="mt-4">
          Only the prayer team should open these. They never appear on the site.
        </p>
      )}
      <ul className="mt-5 grid gap-4 xl:grid-cols-2">
        {shown.map((p) => (
          <li key={p.id}>
            <Panel className="flex h-full flex-col">
              <p className="flex flex-wrap justify-between gap-2">
                <span className="font-semibold">{p.name}</span>
                <span className="text-muted-foreground text-sm">
                  {p.category} · {p.at} · {p.prayed} prayed
                </span>
              </p>
              {editing === p.id ? (
                <textarea
                  aria-label="Edit prayer"
                  rows={4}
                  autoFocus
                  value={p.text}
                  onChange={(e) => set(p.id, { text: e.target.value })}
                  className={cn(inputClass, "mt-3")}
                />
              ) : (
                <p className="mt-3 text-lg leading-7">{p.text}</p>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                {(p.status === "pending" || p.status === "hidden") && (
                  <button
                    type="button"
                    className={small("primary")}
                    onClick={() => move(p, "public", "Approved. It is on the wall.")}
                  >
                    Approve
                  </button>
                )}
                {p.status === "public" && (
                  <button
                    type="button"
                    className={small("gold")}
                    onClick={() => move(p, "answered", "Marked as answered.")}
                  >
                    Mark answered
                  </button>
                )}
                {p.status !== "private" && (
                  <button
                    type="button"
                    className={small("outline")}
                    onClick={() => setEditing(editing === p.id ? "" : p.id)}
                  >
                    {editing === p.id ? "Done" : "Edit"}
                  </button>
                )}
                {p.status !== "hidden" && p.status !== "private" && (
                  <button
                    type="button"
                    className={link}
                    onClick={() => move(p, "hidden", "Hidden.")}
                  >
                    Hide
                  </button>
                )}
              </div>
            </Panel>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <Empty>Nothing here. The queue is clear.</Empty>}
    </>
  );
}

export function Members() {
  const { content, update } = useStore();
  const [filter, setFilter] = useState<"all" | "paid" | "late">("all");
  const [region, setRegion] = useState("");
  const { members } = content;
  const regions = [...new Set(members.map((m) => m.region))];
  const paid = members.filter((m) => m.paid).length;
  const shown = members.filter(
    (m) => (filter === "all" || m.paid === (filter === "paid")) && (!region || m.region === region),
  );
  return (
    <div className="grid gap-4">
      <Panel>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="display-3">$20 monthly contributions</h2>
            <p className="text-muted-foreground mt-1">
              {paid} of {members.length} have given this month (${paid * 20})
            </p>
          </div>
          <button type="button" className={link} onClick={() => void downloadCsv("members")}>
            Export CSV
          </button>
        </div>
        <div className="bg-muted mt-4 h-4 overflow-hidden rounded-full">
          <div
            className="bg-primary h-full rounded-full"
            style={{ width: `${members.length ? (paid / members.length) * 100 : 0}%` }}
          />
        </div>
      </Panel>
      <Panel>
        <div className="mb-4 flex flex-wrap justify-between gap-3">
          <Tabs
            label="Filter by contribution"
            value={filter}
            onChange={setFilter}
            tabs={[
              { key: "all", label: "Everyone" },
              { key: "paid", label: "Paid" },
              { key: "late", label: "Not yet" },
            ]}
          />
          <select
            aria-label="Region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className={cn(inputClass, "w-auto")}
          >
            <option value="">All regions</option>
            {regions.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        <ul className={rowList}>
          {shown.map((m) => (
            <li
              key={m.id}
              className={cn(
                rowCard,
                "grid grid-cols-[1fr_auto] items-center gap-x-4 py-1.5 sm:grid-cols-[1.4fr_1fr_auto]",
              )}
            >
              <span className="font-medium">
                {m.name}
                <span className="text-muted-foreground block text-sm font-normal sm:hidden">
                  {m.region}
                </span>
              </span>
              <span className="text-muted-foreground max-sm:hidden">{m.region}</span>
              <span className="flex items-center gap-3">
                <span className="text-sm">{m.paid ? "Paid" : "Not yet"}</span>
                <Toggle
                  hideLabel
                  label={`${m.name} has paid this month`}
                  checked={m.paid}
                  onChange={(on) =>
                    update("members", (l) => l.map((x) => (x.id === m.id ? { ...x, paid: on } : x)))
                  }
                />
              </span>
            </li>
          ))}
        </ul>
        {shown.length === 0 && <Empty>No members match.</Empty>}
      </Panel>
    </div>
  );
}

const stages: ApplicationStage[] = ["New", "Committee review", "Approved", "Declined"];

export function Applications() {
  const { content, update, refresh } = useStore();
  const [over, setOver] = useState<ApplicationStage | "">("");
  const [letter, setLetter] = useState("");
  const move = (id: string, stage: ApplicationStage) => {
    const a = content.applications.find((x) => x.id === id);
    if (!a || a.stage === stage) return;
    update("applications", (l) => l.map((x) => (x.id === id ? { ...x, stage } : x)));
    moveApplicationFn({ data: { id, stage } }).then(
      () => {
        if (stage === "Approved")
          toast.success(`${a.name} is now a member. A welcome email is on its way.`);
        else if (stage === "Declined") toast(`${a.name} has been told by email.`);
        void refresh();
      },
      (err: Error) => {
        toast.error(err.message);
        void refresh();
      },
    );
  };
  return (
    <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 xl:mx-0 xl:grid xl:grid-cols-4 xl:px-0">
      {stages.map((stage) => {
        const list = content.applications.filter((a) => a.stage === stage);
        const open = stage === "New" || stage === "Committee review";
        return (
          <section
            key={stage}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(stage);
            }}
            onDragLeave={() => setOver("")}
            onDrop={(e) => {
              e.preventDefault();
              setOver("");
              move(e.dataTransfer.getData("text"), stage);
            }}
            className={cn(
              "w-72 shrink-0 snap-start rounded-[1.25rem] p-3 xl:w-auto",
              over === stage ? "bg-band" : "bg-muted",
            )}
          >
            <h2 className="flex justify-between px-2 pb-3 font-sans text-base font-semibold">
              {stage} <span className="text-muted-foreground">{list.length}</span>
            </h2>
            <ul className="grid gap-3">
              {list.map((a) => {
                const left = 30 - a.daysWaiting;
                return (
                  <li
                    key={a.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("text", a.id)}
                    className="bg-card cursor-grab rounded-2xl p-4"
                  >
                    <p className="font-medium">{a.name}</p>
                    <p className="text-muted-foreground text-sm">
                      {a.email}
                      {a.region && ` · ${a.region}`}
                    </p>
                    <button
                      type="button"
                      onClick={() => setLetter(letter === a.id ? "" : a.id)}
                      aria-expanded={letter === a.id}
                      className="text-link mt-1 min-h-11 text-sm font-medium underline underline-offset-4"
                    >
                      {letter === a.id ? "Hide the letter" : "Read the letter"}
                    </button>
                    {letter === a.id && (
                      <p className="bg-muted mt-1 max-h-60 overflow-y-auto rounded-xl p-3 text-[.9375rem] whitespace-pre-line">
                        {a.letter}
                      </p>
                    )}
                    {open && (
                      <p
                        className={cn(
                          "mt-2 w-fit rounded-full px-3 py-1 text-sm font-semibold",
                          left <= 10 ? "bg-gold text-deep" : "bg-band",
                        )}
                      >
                        {left > 0 ? `${left} days left to answer` : "Answer overdue"}
                      </p>
                    )}
                    <select
                      aria-label={`Stage for ${a.name}`}
                      value={stage}
                      onChange={(e) => {
                        const next = stages.find((s) => s === e.target.value);
                        if (next) move(a.id, next);
                      }}
                      className={cn(inputClass, "mt-3")}
                    >
                      {stages.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </li>
                );
              })}
            </ul>
            {list.length === 0 && <p className="text-muted-foreground px-2 py-6">No one here.</p>}
          </section>
        );
      })}
    </div>
  );
}

export function Leadership() {
  const { content, update } = useStore();
  return (
    <RecordEditor<Leader>
      items={content.leaders}
      onChange={(v) => update("leaders", () => v)}
      idOf={byId}
      titleOf={(l) => l.role}
      noteOf={(l) => l.name}
      preview="/about"
      fields={[
        { key: "name", label: "Name" },
        { key: "role", label: "Role" },
        { key: "roleRw", label: "Role in Kinyarwanda" },
        { key: "bio", label: "One line about them", type: "area" },
        { key: "term", label: "Two-year term" },
        { key: "photo", label: "Portrait", type: "photo", optional: true },
      ]}
    />
  );
}

export function Assemblies() {
  const { content, update } = useStore();
  return (
    <RecordEditor<Assembly>
      items={content.assemblies}
      onChange={(v) => update("assemblies", () => v)}
      idOf={byId}
      titleOf={(a) => a.title}
      noteOf={(a) => a.kind}
      preview="/events"
      blank={() => ({
        id: uid(),
        title: "New assembly",
        kind: "Ordinary",
        date: null,
        agenda: "[AGENDA]",
        invitationsSentAt: null,
        invitationsCount: 0,
        minutes: "",
        attendance: null,
      })}
      fields={[
        { key: "title", label: "Title" },
        { key: "kind", label: "Kind", type: "select", options: ["Ordinary", "Emergency"] },
        { key: "date", label: "Date", type: "date" },
        { key: "agenda", label: "Agenda", type: "area" },
      ]}
      extra={(a) => <AssemblyActions assembly={a} />}
    />
  );
}

function AssemblyActions({ assembly: a }: { assembly: Assembly }) {
  const { content, update, refresh } = useStore();
  const [busy, setBusy] = useState(false);
  const notice = a.kind === "Emergency" ? 15 : 30;
  const due = a.date ? new Date(new Date(a.date).getTime() - notice * 86_400_000) : null;
  const late = due !== null && due < new Date();
  const set = (change: Partial<Assembly>) =>
    update("assemblies", (l) => l.map((x) => (x.id === a.id ? { ...x, ...change } : x)));
  const minutes = a.minutes ? content.media[a.minutes] : undefined;
  return (
    <>
      <Panel className="bg-band">
        <h2 className="display-3">Invitations</h2>
        <p className="mt-2">
          Members must be invited {notice} days before.{" "}
          {due
            ? `Send them by ${due.toLocaleDateString("en-AU", { dateStyle: "full" })}.`
            : "Choose a date and save to see the deadline."}
          {late && " That day has passed, so choose a later date."}
        </p>
        {a.invitationsSentAt && (
          <p className="mt-2 font-medium">
            Sent to {a.invitationsCount} members on{" "}
            {new Date(a.invitationsSentAt).toLocaleDateString("en-AU", { dateStyle: "long" })}.
          </p>
        )}
        <button
          type="button"
          disabled={!a.date || late || busy}
          className={btnClass("primary", "mt-4")}
          onClick={() => {
            setBusy(true);
            assemblyInvitationsFn({ data: { id: a.id } })
              .then(
                (r) => {
                  toast.success(`Invitations emailed to ${r.sent} members.`);
                  void refresh();
                },
                (err: Error) => toast.error(err.message),
              )
              .finally(() => setBusy(false));
          }}
        >
          {busy
            ? "Sending…"
            : a.invitationsSentAt
              ? "Send the invitations again"
              : "Email the invitations"}
        </button>
      </Panel>
      <Panel>
        <h2 className="display-3">Minutes and attendance</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Label text="Members present">
            <input
              type="number"
              min={0}
              value={a.attendance ?? ""}
              onChange={(e) =>
                set({ attendance: e.target.value === "" ? null : Number(e.target.value) })
              }
              className={inputClass}
            />
          </Label>
          <div>
            <p className="mb-1.5 text-sm font-medium">Minutes (PDF, private)</p>
            {minutes ? (
              <a
                href={minutes.src}
                target="_blank"
                rel="noreferrer"
                className="text-link font-medium underline"
              >
                Open the minutes
              </a>
            ) : (
              <p className="text-muted-foreground">Not uploaded yet.</p>
            )}
            <label
              className={btnClass("outline", "has-focus-visible:outline-gold mt-2 cursor-pointer")}
            >
              Upload minutes
              <input
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  uploadFile("minutes", file, { alt: `Minutes: ${a.title}` }).then(
                    (info) => {
                      update("media", (all) => ({ ...all, [info.slug]: info }));
                      set({ minutes: info.slug });
                      toast.success("Minutes uploaded. Only signed-in admins can open them.");
                    },
                    (err: Error) => toast.error(err.message),
                  );
                }}
              />
            </label>
          </div>
        </div>
      </Panel>
    </>
  );
}

export function Messages() {
  const { content, update, viewer } = useStore();
  const topics = [...new Set(content.messages.map((m) => m.topic))];
  const [topic, setTopic] = useState("All");
  const [replying, setReplying] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const canWrite = viewer?.permissions.messages.write ?? false;
  const shown = content.messages.filter(
    (m) => (topic === "All" || m.topic === topic) && m.status !== "Archived",
  );
  const setStatus = (id: string, status: "New" | "Replied" | "Archived") =>
    update("messages", (l) => l.map((x) => (x.id === id ? { ...x, status } : x)));
  const send = (id: string) => {
    setBusy(true);
    replyFn({ data: { id, text } })
      .then(
        () => {
          setStatus(id, "Replied");
          setReplying("");
          setText("");
          toast.success("Reply sent.");
        },
        (err: Error) => toast.error(err.message),
      )
      .finally(() => setBusy(false));
  };
  return (
    <>
      <Tabs
        label="Topic"
        value={topic}
        onChange={setTopic}
        tabs={["All", ...topics].map((x) => ({ key: x, label: x }))}
      />
      <ul className="mt-5 grid gap-4">
        {shown.map((m) => (
          <li key={m.id}>
            <Panel>
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="display-3">{m.subject}</h2>
                <span className="text-muted-foreground text-sm">
                  {m.at} · {m.status}
                </span>
              </div>
              <p className="text-muted-foreground">
                {m.name}, {m.email} · {m.topic}
              </p>
              <p className="mt-4 max-w-3xl whitespace-pre-line">{m.text}</p>
              {replying === m.id && (
                <Label text={`Your reply to ${m.name}`}>
                  <textarea
                    rows={6}
                    autoFocus
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className={cn(inputClass, "mt-3")}
                  />
                </Label>
              )}
              {canWrite && (
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {replying === m.id ? (
                    <>
                      <button
                        type="button"
                        disabled={busy || text.trim().length < 2}
                        onClick={() => send(m.id)}
                        className={btnClass("primary")}
                      >
                        {busy ? "Sending…" : "Send reply"}
                      </button>
                      <button type="button" className={link} onClick={() => setReplying("")}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setReplying(m.id);
                        setText(`Dear ${m.name.split(" ")[0] ?? m.name},\n\n`);
                      }}
                      className={btnClass("primary")}
                    >
                      Reply by email
                    </button>
                  )}
                  <Toggle
                    label="Replied"
                    checked={m.status === "Replied"}
                    onChange={(on) => setStatus(m.id, on ? "Replied" : "New")}
                  />
                  <button
                    type="button"
                    className={link}
                    onClick={() => setStatus(m.id, "Archived")}
                  >
                    Archive
                  </button>
                </div>
              )}
            </Panel>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <Empty>No messages yet.</Empty>}
    </>
  );
}

export function Newsletter() {
  const { content, update } = useStore();
  const { subscribers } = content;
  const confirmed = subscribers.filter((s) => s.confirmed);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const send = (test: boolean) => {
    setBusy(true);
    newsletterFn({ data: { subject, body, test } })
      .then(
        (r) => {
          toast.success(
            test ? "A test was sent to your own address." : `Sent to ${r.sent} subscribers.`,
          );
          if (!test) {
            setSubject("");
            setBody("");
          }
        },
        (err: Error) => toast.error(err.message),
      )
      .finally(() => setBusy(false));
  };
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1.3fr_1fr]">
      <Panel>
        <h2 className="display-3">Write a newsletter</h2>
        <p className="text-muted-foreground mt-1">
          Goes to the {confirmed.length} people who confirmed their address. Each email carries its
          own unsubscribe link.
        </p>
        <div className="mt-4 grid gap-3">
          <Label text="Subject">
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={inputClass}
            />
          </Label>
          <Label text="Message (blank line between paragraphs)">
            <textarea
              rows={12}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className={inputClass}
            />
          </Label>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={busy || subject.trim().length < 3 || body.trim().length < 20}
            onClick={() => send(true)}
            className={btnClass("outline")}
          >
            Send me a test
          </button>
          <button
            type="button"
            disabled={
              busy || subject.trim().length < 3 || body.trim().length < 20 || confirmed.length === 0
            }
            onClick={() => send(false)}
            className={btnClass("primary")}
          >
            {busy ? "Sending…" : `Send to ${confirmed.length} subscribers`}
          </button>
        </div>
      </Panel>
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="display-3">Subscribers: {confirmed.length}</h2>
          <button type="button" className={link} onClick={() => void downloadCsv("subscribers")}>
            Export CSV
          </button>
        </div>
        <ul className={cn(rowList, "mt-3")}>
          {subscribers.map((s) => (
            <li key={s.id} className={cn(rowCard, "flex items-center justify-between gap-4 py-2")}>
              <span className="min-w-0 truncate">{s.email}</span>
              <span className="text-muted-foreground ml-auto text-sm">
                {s.confirmed ? s.at : "Waiting for confirmation"}
              </span>
              <button
                type="button"
                aria-label={`Remove ${s.email}`}
                className="text-destructive min-h-11 font-medium"
                onClick={() => update("subscribers", (l) => l.filter((x) => x.id !== s.id))}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function UsersScreen() {
  const { content, viewer, refresh } = useStore();
  const queryClient = useQueryClient();
  const canWrite = viewer?.permissions.users.write ?? false;
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [roles, setRoles] = useState<string[]>(["secretary"]);
  const [busy, setBusy] = useState(false);
  const invite = () => {
    setBusy(true);
    inviteUserFn({ data: { email, name, roles: roles as never } })
      .then(
        () => {
          toast.success(`Invitation sent to ${email}.`);
          setEmail("");
          setName("");
          void refresh();
        },
        (err: Error) => toast.error(err.message),
      )
      .finally(() => setBusy(false));
  };
  const change = (id: string, nextRoles: string[], disabled: boolean) =>
    updateUserFn({ data: { userId: id, roles: nextRoles as never, disabled } }).then(
      () => {
        toast.success("Saved.");
        void refresh();
        void queryClient.invalidateQueries({ queryKey: ["session"] });
      },
      (err: Error) => toast.error(err.message),
    );
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1.5fr_1fr]">
      <Panel>
        <h2 className="display-3">People with access</h2>
        <p className="text-muted-foreground mt-1 mb-4 max-w-2xl">
          Roles follow the constitution. Each one is enforced on the server, not only hidden here.
        </p>
        <ul className={rowList}>
          {content.team.map((u) => (
            <li key={u.id} className={cn(rowCard, "grid gap-2 py-3")}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium">
                  {u.name} <span className="text-muted-foreground font-normal">{u.email}</span>
                </span>
                {canWrite && (
                  <Toggle
                    label="Can sign in"
                    checked={!u.disabled}
                    onChange={(on) => void change(u.id, u.roles, !on)}
                  />
                )}
              </div>
              <div className="flex flex-wrap gap-x-4">
                {ROLE_KEYS.map((r) => (
                  <label key={r} className="flex min-h-11 items-center gap-2 text-[.9375rem]">
                    <input
                      type="checkbox"
                      disabled={!canWrite}
                      checked={u.roles.includes(r)}
                      onChange={(e) =>
                        void change(
                          u.id,
                          e.target.checked ? [...u.roles, r] : u.roles.filter((x) => x !== r),
                          u.disabled,
                        )
                      }
                    />
                    {roleName(r)}
                  </label>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </Panel>
      {canWrite && (
        <Panel>
          <h2 className="display-3">Invite someone</h2>
          <p className="text-muted-foreground mt-1">
            They receive an email with a link to choose their own password.
          </p>
          <div className="mt-4 grid gap-3">
            <Label text="Name">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </Label>
            <Label text="Email">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </Label>
            <fieldset>
              <legend className="mb-1 text-sm font-medium">Roles</legend>
              {ROLE_KEYS.map((r) => (
                <label key={r} className="flex min-h-11 items-center gap-2">
                  <input
                    type="checkbox"
                    checked={roles.includes(r)}
                    onChange={(e) =>
                      setRoles(e.target.checked ? [...roles, r] : roles.filter((x) => x !== r))
                    }
                  />
                  {roleName(r)}
                </label>
              ))}
            </fieldset>
            <button
              type="button"
              disabled={busy || !email.includes("@") || !name.trim() || roles.length === 0}
              onClick={invite}
              className={btnClass("primary")}
            >
              {busy ? "Sending…" : "Send the invitation"}
            </button>
          </div>
        </Panel>
      )}
    </div>
  );
}

export function AuditScreen() {
  const [page, setPage] = useState(0);
  const log = useQuery({ queryKey: ["audit", page], queryFn: () => auditFn({ data: { page } }) });
  return (
    <Panel>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground max-w-2xl">
          Every change, export, upload and email sent from the admin, newest first.
        </p>
        <button type="button" className={link} onClick={() => void downloadCsv("audit")}>
          Export CSV
        </button>
      </div>
      {log.isPending ? (
        <p role="status">Loading…</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-[.9375rem]">
            <thead>
              <tr className="border-border border-b">
                <th className="py-2 pr-3 font-semibold">When</th>
                <th className="py-2 pr-3 font-semibold">Who</th>
                <th className="py-2 pr-3 font-semibold">Action</th>
                <th className="py-2 pr-3 font-semibold">What</th>
                <th className="py-2 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody>
              {log.data?.rows.map((r) => (
                <tr key={r.id} className="border-border border-b align-top">
                  <td className="py-2 pr-3 whitespace-nowrap">
                    {new Date(r.at).toLocaleString("en-AU", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </td>
                  <td className="py-2 pr-3">{r.who}</td>
                  <td className="py-2 pr-3">{r.action}</td>
                  <td className="py-2 pr-3">{r.entity}</td>
                  <td className="text-muted-foreground py-2 font-mono text-xs break-all">
                    {r.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
          className={btnClass("outline")}
        >
          Newer
        </button>
        <button
          type="button"
          disabled={!log.data?.more}
          onClick={() => setPage(page + 1)}
          className={btnClass("outline")}
        >
          Older
        </button>
      </div>
    </Panel>
  );
}
