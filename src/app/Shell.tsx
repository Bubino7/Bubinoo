import { useState } from "react";
import { AppLayout } from "../components/AppLayout";
import { IntroPage } from "../pages/IntroPage";

/**
 * Full reload always starts with intro; same tab session keeps the main app until next reload.
 * Deep links (e.g. /projects) still work after intro — URL never switches to a separate “intro route”.
 */
export function Shell() {
  const [introDone, setIntroDone] = useState(false);

  if (!introDone) {
    return <IntroPage onComplete={() => setIntroDone(true)} />;
  }

  return <AppLayout />;
}
