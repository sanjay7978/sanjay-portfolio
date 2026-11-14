"use client";

import { skills, ui } from "@/data/content";
import { graphNodes, graphState, projectsUsing } from "@/lib/skills";
import { useApp } from "@/lib/store";
import { PortalLink } from "../PortalLink";
import { Slot } from "../Slot";

const indexOf = (id: string) => graphNodes.findIndex((n) => n.id === id);

/**
 * The skills as a list of buttons, grouped by cluster. This is the keyboard
 * and screen-reader way into the graph, and the whole feature in plain mode.
 */
export function SkillsPanel() {
  const active = useApp((s) => s.activeSkill);
  const setActive = useApp((s) => s.setActiveSkill);
  const selected = graphNodes.find((n) => n.id === active) ?? null;
  const usedIn = selected ? projectsUsing(selected.label) : [];

  return (
    <>
      <dl className="clusters">
        {skills.map((cluster, c) => (
          <div key={cluster.id}>
            <dt className="label">{cluster.name}</dt>
            <dd>
              <ul className="cluster-items">
                {cluster.items.map((item, i) => {
                  const node = graphNodes.find((n) => !n.hub && n.cluster === c && n.label === item);
                  if (!node) {
                    return (
                      <li key={i}>
                        <Slot value={item} />
                      </li>
                    );
                  }
                  const light = (on: boolean) => () => {
                    graphState.hover = on ? indexOf(node.id) : -1;
                  };
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        className="skill"
                        aria-pressed={active === node.id}
                        onClick={() => setActive(active === node.id ? null : node.id)}
                        onPointerEnter={light(true)}
                        onPointerLeave={light(false)}
                        onFocus={light(true)}
                        onBlur={light(false)}
                      >
                        {item}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        ))}
      </dl>

      <div className="used-in" aria-live="polite">
        {selected ? (
          <>
            <p className="label">
              {selected.label} {"// "}
              {ui.skills.usedIn}
            </p>
            {usedIn.length > 0 ? (
              <ul className="used-in-list">
                {usedIn.map((project) => (
                  <li key={project.slug}>
                    <PortalLink href={`/projects/${project.slug}`} direction="in" slug={project.slug} className="link">
                      {project.name}
                    </PortalLink>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="used-in-none">{ui.skills.none}</p>
            )}
          </>
        ) : (
          <p className="label">{ui.skills.hint}</p>
        )}
      </div>
    </>
  );
}
