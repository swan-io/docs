import Link from "@docusaurus/Link";
import { usePluginData } from "@docusaurus/useGlobalData";
import clsx from "clsx";
import React, { useState } from "react";
import s from "@site/src/pages/index.module.css";
import { Light, SectionHead, trackPointer } from "./parts";

// The stops of the Get started path, read from sidebars.ia.js by plugins/ia-nav,
// in sidebar order. The two pages that close that sidebar are no stops.
const ASIDE = ["/get-started/glossary", "/get-started/get-help"];
const useSteps = () => usePluginData("ia-nav").tops["/get-started"].filter((page) => !ASIDE.includes(page.to));

export default function GetStarted() {
  const steps = useSteps();
  // The stop under the pointer or the keyboard: the rail fills up to it and
  // the stops after it go hollow. -1 is the path at rest.
  const [at, setAt] = useState(-1);

  return (
    <section className={s.start} onPointerMove={trackPointer}>
      <Light />
      <SectionHead title="Get started" to="/get-started" />
      <ol className={clsx(s.path, at >= 0 && s.lit)} style={{ "--n": steps.length, "--at": Math.max(0, at) }} onPointerLeave={() => setAt(-1)}>
        {steps.map((step, i) => (
          <li key={step.to} style={{ "--i": i }}>
            <Link
              className={clsx(s.step, at >= 0 && i > at && s.ahead, i === at && s.at)}
              to={step.to}
              onPointerEnter={() => setAt(i)}
              onFocus={() => setAt(i)}
              onBlur={() => setAt(-1)}
            >
              <span className={s.stepDot}>{i + 1}</span>
              <span className={s.stepTitle}>{step.label}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
