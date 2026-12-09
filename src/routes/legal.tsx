import { createFileRoute } from "@tanstack/react-router";
import { Fact } from "@/components/site/ui";
import { photoSources } from "@/content/images";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/legal")({
  head: () =>
    pageHead(
      "Privacy, terms and credits",
      "How this prototype handles information, and photo credits.",
    ),
  component: Legal,
});

function Legal() {
  return (
    <div className="wrap max-w-3xl pt-36 pb-32 lg:pt-44 lg:pb-44">
      <h1 className="display-1">Privacy, terms and credits</h1>
      <section id="privacy" className="mt-12 scroll-mt-28">
        <h2 className="display-2">Privacy</h2>
        <p className="mt-4">
          This website is a prototype. Anything you type here stays in your own browser, and nothing
          is sent to a server. Clearing your browser data removes it.
        </p>
        <p className="mt-3">
          <Fact>[FULL PRIVACY POLICY TO BE SUPPLIED BEFORE LAUNCH]</Fact>
        </p>
      </section>
      <section id="terms" className="mt-12 scroll-mt-28">
        <h2 className="display-2">Terms</h2>
        <p className="mt-4">
          Online giving is not active, and no payment can be made here.{" "}
          <Fact>[FULL TERMS TO BE SUPPLIED BEFORE LAUNCH]</Fact>
        </p>
      </section>
      <section id="credits" className="mt-12 scroll-mt-28">
        <h2 className="display-2">Photo credits</h2>
        <p className="mt-4">
          The photos are placeholders from Unsplash until the ministry supplies its own. The people
          shown are not connected with Abanaziri Ministry.
        </p>
        <ul className="mt-6 gap-8 text-[.9375rem] sm:columns-2">
          {Object.values(photoSources)
            .filter((p) => p.page)
            .map((p) => (
              <li key={p.page} className="break-inside-avoid py-1.5">
                <a
                  href={p.page}
                  target="_blank"
                  rel="noreferrer"
                  className="underline-offset-4 hover:underline"
                >
                  {p.alt}
                </a>{" "}
                <span className="text-muted-foreground">{p.by}</span>
              </li>
            ))}
        </ul>
      </section>
    </div>
  );
}
