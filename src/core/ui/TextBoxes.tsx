import {
  InfoIcon,
  type LucideIcon,
  MessageCircleQuestionMark,
} from "lucide-react";
import { useEffect, useState } from "react";

import { ShortInfo } from "@composites/ShortInfo";
import { DownloadCSV } from "@ui/DownloadCSV";

import type { TextsObject } from "pages/search/types/texts";
import { AddSearchIndicatorToReportBtn } from "pages/search/ui/AddSearchIndicatorToReport";

// TODO: Merecemos mejor que material, borrar apenas se
// se actualice Search a la nueva UI
import AnnouncementIcon from "@mui/icons-material/Announcement";
import CollectionsBookmarkIcon from "@mui/icons-material/CollectionsBookmark";
import FormatQuoteIcon from "@mui/icons-material/FormatQuote";
import { type OverridableComponent } from "@mui/material/OverridableComponent";
import { type SvgIconTypeMap } from "@mui/material";
import { Spinner } from "@ui/shadCN/component/spinner";

type boxValues = keyof TextsObject | null;
interface DownloadProps<T = Record<string, unknown>> {
  data: T[];
  filename: string;
}

const keyTitleDictionary: Record<
  keyof TextsObject,
  {
    title: string;
    icon: OverridableComponent<SvgIconTypeMap<unknown, "svg">> | LucideIcon;
  }
> = {
  info: { title: "Información", icon: InfoIcon },
  meto: { title: "Metodología", icon: CollectionsBookmarkIcon },
  cons: { title: "Consideraciones", icon: AnnouncementIcon },
  quote: { title: "Autoría", icon: FormatQuoteIcon },
  helper: { title: "Ayuda", icon: MessageCircleQuestionMark },
};

export function TextBoxes<T>({
  addToReportWrapperId,
  texts,
  isLoading = false,
  textsToDisplay = ["meto", "cons", "quote"],
  toggleInfo,
  isInfoOpen,
  download,
}: {
  addToReportWrapperId?: string;
  texts: Partial<TextsObject>;
  isLoading?: boolean;
  textsToDisplay?: (keyof TextsObject)[];
  toggleInfo: () => void;
  isInfoOpen: boolean;
  download: DownloadProps<T>;
}) {
  const [activeBox, setActiveBox] = useState<boxValues>(null);

  useEffect(() => {
    if (isInfoOpen) {
      setActiveBox(null);
    }
  }, [isInfoOpen]);

  const clickOnBox = (name: boxValues) => {
    setActiveBox((prev) => (prev === name ? null : name));
    if (isInfoOpen) {
      toggleInfo();
    }
  };

  const textsAvailable = textsToDisplay.filter(
    (t) => texts?.[t] !== undefined && texts[t] !== "" && keyTitleDictionary[t],
  );

  return isLoading ? (
    <Spinner className="my-1 mx-2 h-8 text-grey" />
  ) : (
    <>
      <div className="flex items-center py-1 px-2 text-grey *:hover:text-accent">
        {addToReportWrapperId && (
          <AddSearchIndicatorToReportBtn
            wrapperId={addToReportWrapperId}
            inButtonGroup={true}
          />
        )}

        {textsAvailable.map((textKey) => {
          const { title, icon: Icon } = keyTitleDictionary[textKey];
          return (
            <button
              key={`indicatorHelper_${textKey}`}
              onClick={() => clickOnBox(textKey)}
              title={title}
            >
              <Icon
                className={`graphinfo3${
                  activeBox === textKey ? " activeBox" : ""
                }`}
              />
            </button>
          );
        })}

        {download && download.data.length > 0 && (
          <DownloadCSV
            className="downBtnSpecial"
            data={download.data}
            filename={download.filename}
          />
        )}
      </div>

      {activeBox !== null && (
        <ShortInfo
          description={texts[activeBox] ?? ""}
          className="graphinfo2"
        />
      )}
    </>
  );
}
