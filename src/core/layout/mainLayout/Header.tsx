import { Link } from "react-router";
import { cn } from "@ui/shadCN/lib/utils";
import type { Names } from "@appTypes/layout";
import { environmentLabel } from "@config/environment";

import { Menu } from "core/layout/mainLayout/header/Menu";
import { Uim } from "core/layout/mainLayout/header/Uim";
import { modulesIcons } from "@assets/dictionaries/modulesIcons";

interface HeaderProps {
  activeModuleInfo: {
    name: string;
    icon: keyof typeof modulesIcons | null;
  };
  headerNames: Names;
  className?: string;
}

export function Header({
  activeModuleInfo,
  headerNames,
  className,
}: HeaderProps) {
  const { title, subtitle } = headerNames;

  const renderCompositeTitle = title !== "" || subtitle !== "";

  return (
    <header
      className={cn(
        "flex flex-wrap justify-between items-center border-b border-b-grey min-h-[60px] md:min-h-[70px] isolate",
        environmentLabel && "bg-secondary/25 border-b-secondary/60",
        className,
      )}
    >
      <div className="flex gap-2 items-baseline p-2 md:px-8 min-w-0 flex-1">
        <Link to="/">
          <h1 className="text-secondary font-semibold! m-0! text-xl/0! sm:text-2xl/0! md:text-5xl/0!">
            BioTablero
            <span className="sr-only">{activeModuleInfo.name}</span>
          </h1>
          {environmentLabel && (
            <span className="inline-flex rounded p-0 text-sm/0 mt-2 mx-0.5 sm:mt-4 font-normal leading-none text-secondary uppercase">
              {environmentLabel}
            </span>
          )}
        </Link>

        <Menu />

        {renderCompositeTitle && (
          <h2 className="hidden lg:block! lg:text-xl! font-light! border-l border-l-grey-light px-4! m-0! truncate min-w-0">
            {title} {subtitle !== "" ? `/ ${subtitle}` : ""}
          </h2>
        )}
      </div>

      <Uim />

      {activeModuleInfo.name !== "" && (
        <div
          className={cn(
            "hidden! lg:flex! gap-4 px-6 items-center self-stretch",
            environmentLabel ? "bg-secondary/20" : "bg-grey-light",
          )}
          aria-hidden="true"
        >
          <span className="hidden xl:inline! text-base text-grey-dark md:text-lg font-normal">
            {activeModuleInfo.name}
          </span>
          {activeModuleInfo.icon && (
            <img
              src={modulesIcons[activeModuleInfo.icon]}
              className="w-14 h-14 fill-accent brightness-0 opacity-70"
              alt=""
            />
          )}
        </div>
      )}
    </header>
  );
}
