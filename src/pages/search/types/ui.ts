import type { SvgIconTypeMap } from "@mui/material";
import type { OverridableComponent } from "@mui/material/OverridableComponent";
import type React from "react";
import type { ComponentType } from "react";

export interface ComponentProps {
  handleAccordionChange?: (
    level: string,
    tabLayerId: string,
    expandedTab?: string,
  ) => void;
  openTab?: string;
}

export interface AccordionComponent {
  label: {
    id: string;
    name: React.ReactNode;
    icon?:
      | string
      | (OverridableComponent<SvgIconTypeMap> & { muiName: string });
    disabled?: boolean;
    collapsed?: boolean;
    expandIcon?: unknown;
    detailId?: string;
    description?: string;
  };
  component?: ComponentType<never>;
  componentProps?: Record<string, unknown>;
  defaultTab?: string;
}
