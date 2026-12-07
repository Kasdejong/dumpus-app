"use client";

import { Redirect } from "~/i18n/redirect";

// Kept so the static export still writes this path: the file is the only way in.
export default function Page() {
  return <Redirect to="/onboarding/access/" />;
}
