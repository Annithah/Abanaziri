import { useState } from "react";
import { Rosette } from "@/components/patterns/rosette";
import { Btn, Photo } from "@/components/site/ui";
import { useStore } from "@/lib/store";

const questions = [
  {
    ask: "What do you do without being asked?",
    answers: [
      { text: "Sing, dance or tap a rhythm", fits: ["worship"] },
      { text: "Check on someone who went quiet", fits: ["care", "wellbeing"] },
      { text: "Pray about it first", fits: ["prayer"] },
      { text: "Start a conversation with a stranger", fits: ["evangelism", "unity"] },
    ],
  },
  {
    ask: "Who do you feel for most?",
    answers: [
      { text: "Young people who are struggling", fits: ["youth"] },
      { text: "Families in a hard season", fits: ["care", "wellbeing"] },
      { text: "People who have never heard the gospel", fits: ["evangelism", "training"] },
      { text: "People who have stopped speaking to each other", fits: ["unity", "prayer"] },
    ],
  },
  {
    ask: "How would you like to begin?",
    answers: [
      { text: "In a group, with music", fits: ["worship", "youth"] },
      { text: "Quietly, behind the scenes", fits: ["prayer", "care"] },
      { text: "By learning first", fits: ["training", "evangelism"] },
      { text: "Around a table, with food", fits: ["unity", "wellbeing"] },
    ],
  },
];

export function FindYourPlace() {
  const { content, t } = useStore();
  const [picks, setPicks] = useState<string[][]>([]);
  const step = picks.length;
  const question = questions[step];

  const scores = new Map<string, number>();
  picks.forEach((fits) =>
    fits.forEach((id, i) => scores.set(id, (scores.get(id) ?? 0) + (i === 0 ? 3 : 2))),
  );
  const bestId = [...scores].sort((a, b) => b[1] - a[1])[0]?.[0];
  const open = content.ministries.filter((m) => m.published);
  const match = open.find((m) => m.id === bestId) ?? open[0];

  return (
    <section
      id="find-your-place"
      className="bg-teal relative isolate scroll-mt-20 overflow-hidden pt-16 pb-32 text-white lg:pt-24 lg:pb-44"
    >
      <Rosette className="text-gold absolute -right-32 -bottom-24 -z-10 w-[30rem] opacity-25 lg:w-[42rem]" />
      <div className="wrap grid gap-10 md:grid-cols-[.8fr_1fr] lg:gap-20">
        <div>
          <h2 className="display-1">{t("Find your place")}</h2>
          <p className="lead mt-5 max-w-md">
            Three short questions, then one ministry to try. There is no wrong answer.
          </p>
        </div>
        <div
          className="rounded-panel bg-card text-card-foreground min-h-[26rem] p-6 md:p-9"
          aria-live="polite"
        >
          {question ? (
            <fieldset key={step} className="animate-rise">
              <legend className="display-3">{question.ask}</legend>
              <p className="text-muted-foreground mt-1">
                Question {step + 1} of {questions.length}
              </p>
              <div className="mt-6 grid gap-2.5">
                {question.answers.map((a) => (
                  <button
                    key={a.text}
                    type="button"
                    onClick={() => setPicks((p) => [...p, a.fits])}
                    className="border-border hover:border-primary hover:bg-tint min-h-13 rounded-2xl border px-5 py-3 text-left font-medium transition-colors"
                  >
                    {a.text}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : (
            match && (
              <div className="animate-rise grid gap-6 sm:grid-cols-[9rem_1fr]">
                <Photo
                  name={match.photo}
                  decorative
                  className="aspect-[3/4] w-36 rounded-[100px_100px_18px_18px]"
                  sizes="160px"
                />
                <div>
                  <p className="text-muted-foreground">You could start with</p>
                  <h3 className="display-2 mt-1">{t(match.title)}</h3>
                  <p className="mt-3">{match.purpose[0]}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Btn to="/contact" search={{ topic: `Join ${match.title}` }} arrow>
                      {t("Say hello")}
                    </Btn>
                    <button
                      type="button"
                      onClick={() => setPicks([])}
                      className="text-link min-h-11 px-2 font-medium underline underline-offset-4"
                    >
                      Start again
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
