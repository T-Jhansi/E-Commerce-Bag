import { ShieldCheck, Truck, Wrench, Clock, Zap } from "lucide-react";

const PROPS = [
  { icon: Zap, title: "30-minute delivery", description: "Kochi city, during working hours" },
  { icon: Truck, title: "Free shipping", description: "On orders above ₹2,500" },
  { icon: ShieldCheck, title: "Registered warranty", description: "Claim and track online" },
  { icon: Wrench, title: "Repair & service", description: "A dedicated service desk" },
  { icon: Clock, title: "Clock Room", description: "Safekeeping while you travel" },
];

export function ValueProps() {
  return (
    <section className="border-y border-neutral-200 bg-white py-10">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-8 px-5 sm:px-10 lg:grid-cols-5">
        {PROPS.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="flex flex-col items-center gap-2 text-center">
              <Icon className="h-6 w-6 text-black" strokeWidth={1.5} />
              <h3 className="text-sm font-bold text-black">{p.title}</h3>
              <p className="text-xs text-neutral-500">{p.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
