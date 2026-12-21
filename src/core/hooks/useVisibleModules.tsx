import { useMemo } from "react";

import { useUserCTX } from "@hooks/UserCTX";

import {
  displayModules,
  type DisplayModule,
} from "core/layout/mainLayout/modules";

export function useVisibleModules(): DisplayModule[] {
  const { user } = useUserCTX();

  return useMemo(
    () => displayModules(user?.username),

    [user?.username],
  );
}
