import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, BookOpen, Hand, HeartHandshake, Music, Sprout, Users, GraduationCap, Mail, MapPin,
  Quote, Pause, Play, ChevronLeft, ChevronRight, Search, Compass, MessageCircleHeart, School, Megaphone, Cross,
  ShieldCheck, Calendar, HandCoins, Menu, X,
} from "lucide-react";
import logo from "@/assets/abanaziri-logo.png.asset.json";
import logoWhite from "@/assets/abanaziri-logo-white.png.asset.json";
import heroWorship from "@/assets/worship_gathering.jpg.asset.json";
import heroChoir from "@/assets/choir_worship.jpg.asset.json";
import heroYouth from "@/assets/youth_mentoring.jpg.asset.json";
import mother from "@/assets/teen_mother_school.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Abanaziri Ministry — Spreading the Gospel, Restoring Lives" },
      { name: "description", content: "A Christian ministry in Brisbane, Australia, sharing the Gospel of Jesus Christ and caring for youth, families and teen mothers." },
    ],
  }),
  component: Index,
});

const slides = [
  { img: heroWorship.url, eyebrow: "Our vision · Mark 16:15", title: <>Go into all the world and <em className="text-gold">preach the Gospel.</em></>, text: "A Christian family making true disciples of Jesus Christ — serving communities with love, hope and practical care." },
  { img: heroChoir.url, eyebrow: "Worship & praise", title: <>Lift every voice in <em className="text-gold">songs of praise.</em></>, text: "We glorify God through song and dance, raising worshippers who serve with joy and excellence." },
  { img: heroYouth.url, eyebrow: "Youth & community", title: <>Restoring lives, <em className="text-gold">one young heart at a time.</em></>, text: "Walking with young people across Australia, guiding them away from drugs and toward the path of salvation." },
];

const nav = [
  { href: "#about", label: "About" },
  { href: "#ministries", label: "Ministries" },
  { href: "#projects", label: "Projects" },
  { href: "#membership", label: "Membership" },
  { href: "#leadership", label: "Leadership" },
];

const pillars = [
  { icon: Megaphone, title: "Evangelism", text: "Sharing the Gospel inside the church and beyond its walls, with those who have not yet met Jesus." },
  { icon: Music, title: "Worship & praise", text: "Glorifying God through song and dance, with a choir that rehearses and grows together." },
  { icon: Sprout, title: "Discipleship", text: "Training believers to become faithful evangelists, fully equipped for every good work." },
  { icon: HeartHandshake, title: "Caring for the vulnerable", text: "Supporting those in need and the wellbeing of every member of our community." },
  { icon: Users, title: "Youth outreach", text: "Walking with young people affected by drugs and guiding them toward salvation." },
  { icon: Hand, title: "Unity & reconciliation", text: "Building a culture of unity and peace within the communities where we live." },
];

const steps = [
  { icon: Search, title: "Identify", text: "We find teen mothers who left school and listen to their individual needs." },
  { icon: Compass, title: "Plan", text: "Together with families and schools, we build a realistic return-to-school plan." },
  { icon: School, title: "Equip", text: "Fees, uniforms, materials, transport and childcare — so nothing stands in the way." },
  { icon: MessageCircleHeart, title: "Walk alongside", text: "Counselling and mentorship keep each young mother focused, confident and supported." },
];

const results = [
  "More teen mothers return to formal education",
  "Better school attendance and retention",
  "Less stigma and discrimination",
  "Stronger family and community support",
  "Greater confidence and life skills",
  "A path to economic independence",
];

const projects = [
  { icon: GraduationCap, tag: "Education", title: "Teach Them Initiative", text: "Opening doors to learning for children and young people who need a second chance." },
  { icon: HeartHandshake, tag: "Flagship", title: "Teen Mothers Back to School", text: "School fees, mentoring, counselling and childcare support so young mothers can finish their education." },
  { icon: Sprout, tag: "Skills", title: "Youth Career — Vocational School", text: "Practical vocational training that prepares youth for dignified work and independence." },
];

const facts = [
  { value: 2, suffix: " yrs", label: "Leadership term, renewable once" },
  { value: 30, suffix: " days", label: "Reply time for membership requests" },
  { value: 20, prefix: "$", label: "Minimum monthly member contribution" },
  { value: 8, label: "Ministry goals guiding our work" },
];

const requirements = [
  "Be saved and live by Christian values",
  "Belong to a church with a good testimony",
  "Embrace the vision and mission of Abanaziri",
  "Respect the ministry's leadership and programs",
  "Accept the ministry's principles and rules",
  "Give a monthly contribution of at least $20",
];

const joinSteps = [
  { n: "01", title: "Receive the guidelines", text: "Read the principles and rules that guide every member." },
  { n: "02", title: "Write your request", text: "Send a letter to the Legal Representative of the ministry." },
  { n: "03", title: "Meet the committee", text: "The executive committee reviews your request and talks with you." },
  { n: "04", title: "Welcome home", text: "You receive an answer within 30 days." },
];

const leaders = [
  { role: "Legal Representative", text: "Represents the ministry, guards its vision and leads the general assembly." },
  { role: "Deputy Representative", text: "Cares for members' welfare and oversees the worship team." },
  { role: "Secretary General", text: "Keeps records, correspondence and the ministry's administration." },
  { role: "Prayer Leader", text: "Carries the ministry in prayer and leads intercession." },
  { role: "Treasurer", text: "Stewards the ministry's finances with integrity." },
  { role: "Advisors", text: "Offer wisdom and counsel to the executive committee." },
];

const scriptures = ["Go into all the world", "Preach the Gospel", "Make disciples", "Serve the vulnerable", "Raise up worshippers", "Restore the youth", "Unity & reconciliation"];

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function CountUp({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setN(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min((t - start) / 1400, 1);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{prefix}{n}{suffix}</span>;
}

function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 7000);
    return () => clearInterval(id);
  }, [playing, index]);
  const go = (i: number) => { setIndex((i + slides.length) % slides.length); setPlaying(false); };
  const s = slides[index]!;

  return (
    <section id="top" aria-label="Welcome slideshow" className="relative isolate h-svh min-h-[640px] overflow-hidden bg-teal-deep">
      {slides.map((sl, i) => (
        <div key={i} aria-hidden={i !== index} className={`absolute inset-0 -z-10 transition-opacity duration-[1400ms] ${i === index ? "opacity-100" : "opacity-0"}`}>
          <img src={sl.img} alt="" className={`h-full w-full object-cover ${i === index ? "animate-kenburns" : ""}`} fetchPriority={i === 0 ? "high" : "low"} />
        </div>
      ))}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-teal-deep via-teal-deep/55 to-teal-deep/25" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-teal-deep/70 to-transparent" />

      <div className="mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-36 md:pb-40">
        <div key={index}>
          <p className="animate-rise mb-6 inline-flex items-center gap-2 rounded-full border border-primary-foreground/25 bg-primary-foreground/5 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground/90 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" /> {s.eyebrow}
          </p>
          <h1 className="animate-rise max-w-4xl font-display text-5xl font-medium leading-[1.02] text-primary-foreground [animation-delay:120ms] md:text-7xl lg:text-8xl">{s.title}</h1>
          <p className="animate-rise mt-6 max-w-xl text-lg text-primary-foreground/80 [animation-delay:240ms]">{s.text}</p>
          <div className="animate-rise mt-10 flex flex-wrap gap-4 [animation-delay:360ms]">
            <a href="#membership" className="group inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 font-semibold text-teal-deep transition-transform hover:-translate-y-0.5">
              Become a member <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a href="#projects" className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/40 px-7 py-3.5 font-semibold text-primary-foreground backdrop-blur-sm transition-colors hover:bg-primary-foreground/10">
              Our projects
            </a>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 border-t border-primary-foreground/15 bg-teal-deep/30 backdrop-blur-md">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-6 px-6 py-5">
          <div className="grid grid-cols-3 gap-4">
            {slides.map((sl, i) => (
              <button key={i} type="button" onClick={() => go(i)} aria-label={`Show slide ${i + 1}`} className="group text-left">
                <span className="block h-0.5 overflow-hidden rounded-full bg-primary-foreground/20">
                  {i === index && <span key={`${index}-${playing}`} className={`block h-full bg-gold ${playing ? "animate-progress" : ""}`} />}
                </span>
                <span className={`mt-2 hidden truncate text-xs uppercase tracking-[0.15em] sm:block ${i === index ? "text-primary-foreground" : "text-primary-foreground/50 group-hover:text-primary-foreground/80"}`}>{sl.eyebrow}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className="grid h-10 w-10 place-items-center rounded-full border border-primary-foreground/30 text-primary-foreground transition-colors hover:bg-primary-foreground/10"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause slideshow" : "Play slideshow"} className="grid h-10 w-10 place-items-center rounded-full bg-primary-foreground/10 text-primary-foreground transition-colors hover:bg-primary-foreground/20">{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className="grid h-10 w-10 place-items-center rounded-full border border-primary-foreground/30 text-primary-foreground transition-colors hover:bg-primary-foreground/10"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const solid = scrolled || open;
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${solid ? "bg-background/85 shadow-sm backdrop-blur-xl" : ""}`}>
      <div className={`mx-auto flex max-w-7xl items-center justify-between px-6 transition-all duration-500 ${solid ? "py-3" : "py-5"}`}>
        <a href="#top" aria-label="Abanaziri Ministry home">
          <img src={solid ? logo.url : logoWhite.url} alt="Abanaziri Ministry" className={`w-auto transition-all duration-500 ${solid ? "h-10" : "h-12"}`} />
        </a>
        <nav className="hidden items-center gap-8 lg:flex">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className={`relative text-sm font-medium transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-gold after:transition-transform hover:after:scale-x-100 ${solid ? "text-foreground/75 hover:text-foreground" : "text-primary-foreground/85 hover:text-primary-foreground"}`}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a href="#join" className="rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-teal-deep transition-transform hover:-translate-y-0.5">Join us</a>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-label={open ? "Close menu" : "Open menu"} className={`grid h-10 w-10 place-items-center rounded-full lg:hidden ${solid ? "text-foreground" : "text-primary-foreground"}`}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="animate-rise grid gap-1 border-t border-border px-6 py-4 lg:hidden">
          {nav.map((n) => <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 font-display text-2xl hover:bg-secondary">{n.label}</a>)}
        </nav>
      )}
    </header>
  );
}

function Eyebrow({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] ${light ? "text-gold" : "text-primary"}`}><span className="h-px w-8 bg-gold" />{children}</p>;
}

function Index() {
  useReveal();
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <Header />
      <HeroSlider />

      {/* Scripture marquee */}
      <div className="overflow-hidden border-b border-border bg-secondary py-6">
        <div className="animate-marquee flex w-max gap-12 whitespace-nowrap">
          {[...scriptures, ...scriptures].map((t, i) => (
            <span key={i} className="flex items-center gap-12 font-display text-3xl italic text-secondary-foreground/80 md:text-4xl">
              {t} <Cross className="h-5 w-5 text-gold" />
            </span>
          ))}
        </div>
      </div>

      {/* About */}
      <section id="about" className="mx-auto max-w-7xl px-6 py-24 md:py-32">
        <div className="grid gap-16 md:grid-cols-[1fr_1.2fr] md:items-center">
          <div className="reveal">
            <Eyebrow>Who we are</Eyebrow>
            <h2 className="mt-5 font-display text-4xl leading-tight md:text-6xl">A ministry rooted in faith, reaching every nation.</h2>
            <p className="mt-6 max-w-md leading-relaxed text-muted-foreground">
              Abanaziri Ministries is a Christian organisation with its home in Yarrabilba, Brisbane, serving across all of Australia — and carrying the Gospel to the world.
            </p>
            <img src={logo.url} alt="" className="animate-floaty mt-10 h-24 w-auto opacity-90" />
          </div>
          <div className="grid gap-6">
            <article className="reveal group rounded-3xl bg-card p-8 shadow-sm ring-1 ring-border transition-all duration-500 hover:-translate-y-1 hover:shadow-xl md:p-10" style={{ ["--d" as string]: "100ms" }}>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Our vision</p>
              <p className="mt-3 font-display text-3xl leading-snug">To proclaim the good news of Jesus Christ.</p>
              <p className="mt-3 text-sm text-muted-foreground">Mark 16:15</p>
            </article>
            <article className="reveal relative overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground transition-all duration-500 hover:-translate-y-1 hover:shadow-xl md:p-10" style={{ ["--d" as string]: "220ms" }}>
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold/20 blur-2xl" />
              <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-gold">Our mission</p>
              <p className="relative mt-3 font-display text-3xl leading-snug">To make true disciples who turn away from sin and walk in the footsteps of Christ.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Facts */}
      <section className="bg-teal-deep py-20 text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((f, i) => (
            <div key={f.label} className="reveal border-l border-primary-foreground/15 pl-6" style={{ ["--d" as string]: `${i * 100}ms` }}>
              <p className="font-display text-6xl text-gold md:text-7xl"><CountUp to={f.value} prefix={f.prefix} suffix={f.suffix} /></p>
              <p className="mt-2 text-sm text-primary-foreground/70">{f.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pillars */}
      <section id="ministries" className="bg-secondary py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <Eyebrow>What we do</Eyebrow>
              <h2 className="mt-5 font-display text-4xl leading-tight md:text-6xl">Growing the whole person — spirit, mind and life.</h2>
            </div>
            <p className="max-w-sm text-muted-foreground">So that every child of God is complete, thoroughly equipped for every good work.</p>
          </div>
          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="reveal group relative overflow-hidden rounded-3xl bg-card p-8 ring-1 ring-border transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl md:p-10" style={{ ["--d" as string]: `${(i % 3) * 100}ms` }}>
                <div className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-linear-to-r from-primary to-gold transition-transform duration-500 group-hover:scale-x-100" />
                <span className="font-display text-sm text-muted-foreground">0{i + 1}</span>
                <span className="mt-4 grid h-14 w-14 place-items-center rounded-2xl bg-accent text-primary transition-all duration-500 group-hover:rotate-6 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-6 font-display text-2xl">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured project */}
      <section id="projects" className="mx-auto max-w-7xl px-6 py-24 md:py-32">
        <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
          <div className="reveal relative">
            <div className="overflow-hidden rounded-[2rem]">
              <img src={mother.url} alt="A young mother in school uniform holding her books" className="aspect-4/5 w-full object-cover transition-transform duration-[1500ms] hover:scale-105" />
            </div>
            <div className="animate-floaty absolute -bottom-8 left-6 right-6 rounded-2xl bg-card p-6 shadow-xl ring-1 ring-border sm:left-auto sm:-right-6 sm:w-72">
              <Quote className="h-5 w-5 text-gold" />
              <p className="mt-2 font-display text-xl leading-snug">Becoming a mother young should never end a girl's chance to learn.</p>
            </div>
          </div>
          <div className="reveal" style={{ ["--d" as string]: "150ms" }}>
            <Eyebrow>Featured project</Eyebrow>
            <h2 className="mt-5 font-display text-4xl leading-tight md:text-6xl">Teen Mothers <em className="text-gold">back to school</em></h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              Many young mothers leave school because of stigma, cost and childcare. We help them return and stay — in a safe, supportive environment, together with their families, schools and communities.
            </p>
            <div className="mt-10 grid gap-4">
              {steps.map(({ icon: Icon, title, text }, i) => (
                <div key={title} className="group flex gap-5 rounded-2xl p-4 transition-colors hover:bg-secondary">
                  <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Icon className="h-5 w-5" />
                    <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-gold text-[10px] font-bold text-teal-deep">{i + 1}</span>
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl">{title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Expected results */}
        <div className="reveal mt-32 rounded-[2rem] bg-secondary p-8 md:p-14">
          <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
            <div>
              <Eyebrow>The change we pray for</Eyebrow>
              <h3 className="mt-5 font-display text-3xl leading-tight md:text-4xl">Healthier families, stronger communities, an educated generation.</h3>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {results.map((r, i) => (
                <li key={r} className="reveal flex items-start gap-4 rounded-2xl bg-card p-5 ring-1 ring-border" style={{ ["--d" as string]: `${i * 70}ms` }}>
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <span className="text-sm leading-relaxed">{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* All projects */}
        <div className="mt-24 grid gap-6 md:grid-cols-3">
          {projects.map(({ icon: Icon, tag, title, text }, i) => (
            <article key={title} className="reveal group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card p-8 transition-all duration-500 hover:-translate-y-2 hover:border-primary hover:shadow-2xl" style={{ ["--d" as string]: `${i * 120}ms` }}>
              <div className="absolute inset-0 -z-0 translate-y-full bg-primary transition-transform duration-500 group-hover:translate-y-0" />
              <div className="relative flex items-center justify-between">
                <Icon className="h-7 w-7 text-primary transition-colors group-hover:text-gold" />
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">{tag}</span>
              </div>
              <h3 className="relative mt-10 font-display text-2xl transition-colors group-hover:text-primary-foreground">{title}</h3>
              <p className="relative mt-2 leading-relaxed text-muted-foreground transition-colors group-hover:text-primary-foreground/80">{text}</p>
              <ArrowUpRight className="relative mt-8 h-5 w-5 text-primary transition-all group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-gold" />
            </article>
          ))}
        </div>
      </section>

      {/* Scripture parallax */}
      <section className="relative isolate overflow-hidden py-32 md:py-44">
        <div className="absolute inset-0 -z-10 bg-fixed bg-cover bg-center" style={{ backgroundImage: `url(${heroChoir.url})` }} />
        <div className="absolute inset-0 -z-10 bg-teal-deep/85" />
        <div className="reveal mx-auto max-w-4xl px-6 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-gold" />
          <blockquote className="mt-8 font-display text-3xl leading-snug text-primary-foreground md:text-5xl">
            “Go into all the world and preach the gospel to all creation.”
          </blockquote>
          <p className="mt-6 text-sm uppercase tracking-[0.25em] text-gold">Mark 16:15</p>
        </div>
      </section>

      {/* Membership */}
      <section id="membership" className="mx-auto max-w-7xl px-6 py-24 md:py-32">
        <div className="reveal max-w-2xl">
          <Eyebrow>Membership</Eyebrow>
          <h2 className="mt-5 font-display text-4xl leading-tight md:text-6xl">Become part of the Abanaziri family.</h2>
        </div>
        <div className="mt-16 grid gap-12 lg:grid-cols-2">
          <div className="reveal rounded-3xl bg-card p-8 ring-1 ring-border md:p-10">
            <h3 className="font-display text-2xl">Who can join</h3>
            <ul className="mt-6 divide-y divide-border">
              {requirements.map((r) => (
                <li key={r} className="flex items-center gap-4 py-4">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-gold" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
          <ol className="relative grid gap-8 before:absolute before:bottom-4 before:left-6 before:top-4 before:w-px before:bg-border">
            {joinSteps.map((s, i) => (
              <li key={s.n} className="reveal relative flex gap-6" style={{ ["--d" as string]: `${i * 120}ms` }}>
                <span className="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary font-display text-lg text-primary-foreground ring-8 ring-background">{s.n}</span>
                <div className="min-w-0 pt-1">
                  <h3 className="font-display text-2xl">{s.title}</h3>
                  <p className="mt-1 text-muted-foreground">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Leadership */}
      <section id="leadership" className="bg-secondary py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <Eyebrow>Leadership</Eyebrow>
              <h2 className="mt-5 font-display text-4xl leading-tight md:text-6xl">Servant leaders, chosen by the assembly.</h2>
            </div>
            <p className="flex max-w-sm items-center gap-3 text-muted-foreground"><Calendar className="h-5 w-5 shrink-0 text-primary" /> Elected by secret ballot for two-year terms. The general assembly meets every year.</p>
          </div>
          <div className="mt-16 grid gap-px overflow-hidden rounded-3xl bg-border sm:grid-cols-2 lg:grid-cols-3">
            {leaders.map((l, i) => (
              <div key={l.role} className="reveal group bg-card p-8 transition-colors duration-500 hover:bg-teal-deep md:p-10" style={{ ["--d" as string]: `${(i % 3) * 100}ms` }}>
                <span className="grid h-14 w-14 place-items-center rounded-full bg-accent font-display text-xl text-primary transition-colors group-hover:bg-gold group-hover:text-teal-deep">{l.role.charAt(0)}</span>
                <h3 className="mt-6 font-display text-2xl transition-colors group-hover:text-primary-foreground">{l.role}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground transition-colors group-hover:text-primary-foreground/70">{l.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Join */}
      <section id="join" className="px-6 py-24 md:py-32">
        <div className="reveal relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-teal-deep px-8 py-20 text-center md:px-16 md:py-28">
          <div className="animate-floaty absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary/50 blur-3xl" />
          <div className="animate-floaty absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-gold/25 blur-3xl [animation-delay:-3s]" />
          <div className="relative">
            <Eyebrow light><span className="mx-auto">Get involved</span></Eyebrow>
            <h2 className="mx-auto mt-5 max-w-3xl font-display text-4xl leading-tight text-primary-foreground md:text-6xl">Walk with us. Serve with us. Grow with us.</h2>
            <p className="mx-auto mt-6 max-w-xl text-primary-foreground/75">
              Become a member, partner with our projects, or give to support families and young people across Australia and beyond.
            </p>
            <div className="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-3">
              {[
                { icon: Users, label: "Become a member", href: "mailto:info@abanaziri.org?subject=Membership" },
                { icon: HandCoins, label: "Give & support", href: "mailto:info@abanaziri.org?subject=Giving" },
                { icon: HeartHandshake, label: "Partner with us", href: "mailto:info@abanaziri.org?subject=Partnership" },
              ].map(({ icon: Icon, label, href }) => (
                <a key={label} href={href} className="group flex flex-col items-center gap-3 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 p-6 text-primary-foreground backdrop-blur-sm transition-all hover:-translate-y-1 hover:border-gold hover:bg-primary-foreground/10">
                  <Icon className="h-6 w-6 text-gold transition-transform group-hover:scale-110" />
                  <span className="font-semibold">{label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <img src={logo.url} alt="Abanaziri Ministry" className="h-16 w-auto" />
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">Spreading the Gospel of Jesus Christ and restoring lives across Australia and the world.</p>
          </div>
          <nav className="grid content-start gap-2 text-sm">
            <p className="mb-2 font-semibold">Explore</p>
            {nav.map((n) => <a key={n.href} href={n.href} className="text-muted-foreground transition-colors hover:text-primary">{n.label}</a>)}
          </nav>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p className="mb-2 font-semibold text-foreground">Contact</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Yarrabilba, Brisbane, Queensland</p>
            <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> info@abanaziri.org</p>
          </div>
        </div>
        <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Abanaziri Ministry. All rights reserved.</div>
      </footer>
    </div>
  );
}
