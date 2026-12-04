import { createFileRoute } from "@tanstack/react-router";
import { DeviceScene, Tv } from "@/components/site/devices";
import { Btn } from "@/components/site/ui";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/showcase")({
  head: () =>
    pageHead(
      "Responsive showcase",
      "The live website on a phone, an iPad, a computer and a big screen.",
    ),
  component: Showcase,
});

const scenes = [
  { path: "/", title: "Home" },
  { path: "/programmes", title: "Programmes" },
  { path: "/give", title: "Give" },
  { path: "/admin?preview=true", title: "Admin" },
  { path: "/", title: "Home, in Deep Teal", deep: true },
];

function Showcase() {
  return (
    <div className="px-3 pt-32 pb-32 md:px-8 lg:pt-40 lg:pb-44">
      <div className="mx-auto max-w-[1264px] 3xl:max-w-[1700px]">
        <h1 className="display-1 max-w-3xl px-2">One message, shaped for every screen</h1>
        <p className="lead text-muted-foreground mt-5 max-w-xl px-2">
          These are live pages, not pictures. Each device shows the layout it would really get.
        </p>
        <div className="mt-12 grid gap-8 lg:gap-12">
          {scenes.map((s) => (
            <DeviceScene key={s.title} {...s} />
          ))}
          <figure className="rounded-panel bg-band grid items-center gap-8 p-6 md:grid-cols-[1fr_2fr] md:p-12">
            <figcaption>
              <h2 className="display-2">Sunday Display</h2>
              <p className="mt-3">
                For the church screen: the verse of the week, the next gathering and a code to give.
              </p>
              <Btn to="/display" arrow className="mt-6">
                Open full screen
              </Btn>
            </figcaption>
            <div className="@container">
              <Tv path="/display" />
            </div>
          </figure>
        </div>
      </div>
    </div>
  );
}
