import type { CSSProperties } from "react";
import type { SkillGroup } from "@/lib/schemas";
import { InView } from "@/components/ui/InView";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SkillIcon } from "@/components/ui/tag-icons";
import { Wire } from "@/components/ui/Wire";

// One trip of the request through the map, in seconds. Boxes light up as the pulse lands
// (pulse travel time and total loop length are set in globals.css).
const AT = { client: 0, toLogic: 0.3, logic: 1.1, toStores: 1.4, stores: 2.2, toShip: 2.5, ship: 3.3 };

const fadeOnly = { "--y": "0px" } as CSSProperties;

function Layer({ group, at }: { group: SkillGroup; at: number }) {
  return (
    <RevealItem
      style={{ "--at": `${at}s` } as CSSProperties}
      className="map-box rounded-xl border border-dashed border-fg/20 bg-card px-3 pt-2.5 pb-3.5 sm:px-4"
    >
      <h3 className="text-[13px] text-muted">{group.category}</h3>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
        {group.items.map(({ name, icon, color }) => (
          <li key={name} className="group flex items-center gap-2 text-[15px] text-fg">
            <span className="grid transition-transform duration-200 group-hover:scale-125">
              <SkillIcon icon={icon} color={color || "var(--accent)"} className="size-4" />
            </span>
            {name}
          </li>
        ))}
      </ul>
    </RevealItem>
  );
}

/** The stack drawn as the system it builds, with a request travelling from the app down to deployment. */
export function Skills({ skills }: { skills: SkillGroup[] }) {
  const layer = (name: SkillGroup["layer"]) => skills.find((group) => group.layer === name)!;

  return (
    <Section id="skills" label="Skills">
      {/* The loop only runs while the map is on screen. */}
      <InView repeat className="map-live">
        <RevealGroup stagger={0.15}>
          <Layer group={layer("client")} at={AT.client} />
          <RevealItem style={fadeOnly}>
            <Wire shape="straight" delay={AT.toLogic} />
          </RevealItem>
          <Layer group={layer("logic")} at={AT.logic} />
          <RevealItem style={fadeOnly}>
            <Wire shape="split" delay={AT.toStores} />
          </RevealItem>
          <div className="grid grid-cols-2 gap-4">
            <Layer group={layer("data")} at={AT.stores} />
            <Layer group={layer("ai")} at={AT.stores} />
          </div>
          <RevealItem style={fadeOnly}>
            <Wire shape="join" delay={AT.toShip} />
          </RevealItem>
          <Layer group={layer("ship")} at={AT.ship} />
        </RevealGroup>
      </InView>
    </Section>
  );
}
