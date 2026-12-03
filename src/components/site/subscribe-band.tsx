import { ImigongoBand } from "@/components/patterns/imigongo-band";
import { useStore } from "@/lib/store";
import { NewsletterForm } from "./footer";

export function SubscribeBand() {
  const { t } = useStore();
  return (
    <section className="relative -mt-12 overflow-hidden bg-[#1a4e56] pt-28 pb-32 text-white lg:pb-44">
      <div className="wrap grid items-center gap-8 md:grid-cols-2">
        <h2 className="display-1 max-w-md uppercase">{t("Never miss a gathering!")}</h2>
        <NewsletterForm
          placeholder="Your email address"
          inputClass="h-15 w-full rounded-full bg-white pr-16 pl-6 text-lg text-[#0e2f34] placeholder:text-[#4b6266]"
        />
      </div>
      <ImigongoBand className="text-gold mt-12 opacity-70" />
    </section>
  );
}
