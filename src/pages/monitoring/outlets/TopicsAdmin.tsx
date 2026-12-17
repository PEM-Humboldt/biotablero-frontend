import { useState } from "react";

import { Button } from "@ui/shadCN/component/button";
import { PageTitleUpdater } from "@ui/PageTitleUpdater";

import type { InitiativeByLocation } from "pages/monitoring/types/initiative";
import { InitiativesSearch } from "pages/monitoring/outlets/topicsAdmin/InitiativesSearch";
import { TopicsList } from "pages/monitoring/outlets/topicsAdmin/TopicsList";
import { AddNewTopics } from "pages/monitoring/outlets/topicsAdmin/AddNewTopics";
import { uiText } from "pages/monitoring/outlets/topicsAdmin/layout/uiText";

export function TopicsAdmin() {
  const [currentInitiative, setCurrentInitiative] =
    useState<InitiativeByLocation | null>(null);
  const [addNewTopics, setAddNewTopics] = useState(false);

  return (
    <main className="page-main">
      <PageTitleUpdater {...uiText.mainHeader.pageTitle} />

      <header>
        <h3>{uiText.mainHeader.title}</h3>
      </header>

      <div className="w-full grid grid-cols-1 md:grid-cols-[30%_70%] gap-4">
        <InitiativesSearch
          currentInitiative={currentInitiative}
          setCurrentInitiative={setCurrentInitiative}
        />

        <div className="p-4 bg-background rounded-lg space-y-4">
          {!currentInitiative ? (
            uiText.topicsList.noInitiative
          ) : (
            <>
              <Button
                title={uiText.mainHeader.uploadTopicBtn.title}
                aria-label={uiText.mainHeader.uploadTopicBtn.title}
                onClick={() => setAddNewTopics((prv) => !prv)}
                className="w-full"
              >
                {uiText.mainHeader.uploadTopicBtn.label}
              </Button>

              {addNewTopics ? (
                <AddNewTopics toInitiative={currentInitiative} />
              ) : (
                <TopicsList fromInitiative={currentInitiative} />
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
