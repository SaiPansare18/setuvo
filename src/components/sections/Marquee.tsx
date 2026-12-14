const ITEMS = [
  "Music festivals",
  "Hackathons",
  "Marathons",
  "Cultural carnivals",
  "Food fests",
  "Founder conclaves",
  "Campus techfests",
  "League finals",
];

export default function Marquee() {
  const doubled = [...ITEMS, ...ITEMS];
  return (
    <div className="overflow-hidden border-y border-ink-line py-6">
      <div className="animate-marquee flex w-max items-center gap-12 whitespace-nowrap">
        {doubled.map((item, i) => (
          <span key={i} className="flex items-center gap-12">
            <span className="font-display text-2xl text-bone-dim sm:text-3xl">
              {item}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-ember" aria-hidden />
          </span>
        ))}
      </div>
    </div>
  );
}
