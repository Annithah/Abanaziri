import { useState } from "react";
import { toast } from "sonner";
import { btnClass, Fact } from "@/components/site/ui";
import type { ApplicationStage, Assembly, Leader, Prayer, PrayerStatus } from "@/content/types";
import { uid, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { downloadCsv, Empty, inputClass, Panel, rowCard, rowList, Tabs, Toggle } from "./kit";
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
          <button
            type="button"
            className={link}
            onClick={() =>
              downloadCsv("members", [
                ["Name", "Region", "Joined", "This month"],
                ...members.map((m) => [m.name, m.region, m.joined, m.paid ? "Paid" : "Not yet"]),
              ])
            }
          >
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
  const { content, update } = useStore();
  const [over, setOver] = useState<ApplicationStage | "">("");
  const move = (id: string, stage: ApplicationStage) => {
    const a = content.applications.find((x) => x.id === id);
    if (!a || a.stage === stage) return;
    update("applications", (l) => l.map((x) => (x.id === id ? { ...x, stage } : x)));
    if (stage === "Approved" && !content.members.some((m) => m.id === id)) {
      update("members", (l) => [
        { id, name: a.name, region: "To confirm", joined: "This month", paid: false },
        ...l,
      ]);
      toast.success(`${a.name} is now a member.`);
    } else if (a.stage === "Approved") {
      // Undoing an approval also takes back the membership it created.
      update("members", (l) => l.filter((m) => m.id !== id));
    }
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
      })}
      fields={[
        { key: "title", label: "Title" },
        { key: "kind", label: "Kind", type: "select", options: ["Ordinary", "Emergency"] },
        { key: "date", label: "Date", type: "date" },
        { key: "agenda", label: "Agenda", type: "area" },
      ]}
      extra={(a) => {
        const notice = a.kind === "Emergency" ? 15 : 30;
        const due = a.date ? new Date(new Date(a.date).getTime() - notice * 86_400_000) : null;
        const late = due !== null && due < new Date();
        return (
          <Panel className="bg-band">
            <h2 className="display-3">Invitations</h2>
            <p className="mt-2">
              Members must be invited {notice} days before.{" "}
              {due
                ? `Send them by ${due.toLocaleDateString("en-AU", { dateStyle: "full" })}.`
                : "Choose a date and save to see the deadline."}
              {late && " That day has passed, so choose a later date."}
            </p>
          </Panel>
        );
      }}
    />
  );
}

export function Messages() {
  const { content, update } = useStore();
  const topics = [...new Set(content.messages.map((m) => m.topic))];
  const [topic, setTopic] = useState("All");
  const shown = content.messages.filter((m) => topic === "All" || m.topic === topic);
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
                <span className="text-muted-foreground text-sm">{m.at}</span>
              </div>
              <p className="text-muted-foreground">
                {m.name}, {m.email}
              </p>
              <p className="mt-4 max-w-3xl whitespace-pre-line">{m.text}</p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <a
                  href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                  className={btnClass("primary")}
                >
                  Reply by email
                </a>
                <Toggle
                  label="Replied"
                  checked={m.status === "Replied"}
                  onChange={(on) =>
                    update("messages", (l) =>
                      l.map((x) =>
                        x.id === m.id
                          ? { ...x, status: on ? ("Replied" as const) : ("New" as const) }
                          : x,
                      ),
                    )
                  }
                />
              </div>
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
  return (
    <Panel>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="display-3">Subscribers: {subscribers.length}</h2>
        <button
          type="button"
          className={link}
          onClick={() =>
            downloadCsv("subscribers", [
              ["Email", "Joined"],
              ...subscribers.map((s) => [s.email, s.at]),
            ])
          }
        >
          Export CSV
        </button>
      </div>
      <ul className={cn(rowList, "mt-3")}>
        {subscribers.map((s) => (
          <li key={s.id} className={cn(rowCard, "flex items-center justify-between gap-4 py-2")}>
            <span className="min-w-0 truncate">{s.email}</span>
            <span className="text-muted-foreground ml-auto text-sm">{s.at}</span>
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
  );
}

export function UsersScreen() {
  const { content, update } = useStore();
  return (
    <Panel>
      <p className="text-muted-foreground mb-4 max-w-2xl">
        Roles follow the constitution. Real accounts and permissions arrive with the backend.{" "}
        <Fact>[PEOPLE TO ASSIGN]</Fact>
      </p>
      <ul className={rowList}>
        {content.team.map((u) => (
          <li
            key={u.id}
            className={cn(
              rowCard,
              "grid items-center gap-x-4 gap-y-1 py-3 sm:grid-cols-[1.2fr_1fr_1.4fr]",
            )}
          >
            <span className="font-medium">{u.name}</span>
            <span className="text-muted-foreground">{u.role}</span>
            <input
              aria-label={`Access for ${u.role}`}
              value={u.access}
              onChange={(e) =>
                update("team", (l) =>
                  l.map((x) => (x.id === u.id ? { ...x, access: e.target.value } : x)),
                )
              }
              className={inputClass}
            />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
