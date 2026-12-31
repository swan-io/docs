import { usePluginData } from "@docusaurus/useGlobalData";
import React from "react";
import { Shortcut } from "@site/src/components/Lesson";
import s from "@site/src/pages/index.module.css";
import { Light, SectionHead, trackPointer } from "./parts";

// The rows of the "Tools and lookups" band of /build, read from that page by
// plugins/ia-home: change them there.
// The six icons play one after the other when the band comes into view and
// when the wave reaches it (useConductor), and each plays under the pointer
// or the keyboard.
export default function DeveloperResources() {
  const { tools } = usePluginData("ia-home");
  return (
    <section className={s.dev} onPointerMove={trackPointer}>
      <Light />
      <SectionHead eyebrow="Building with the API?" title="Developer resources" to="/build" />
      <div className={s.tools}>
        {tools.map((tool) => (
          <Shortcut to={tool.to} icon={tool.icon} title={tool.title} key={tool.to}>
            {tool.text}
          </Shortcut>
        ))}
      </div>
    </section>
  );
}
