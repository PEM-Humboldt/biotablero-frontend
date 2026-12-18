import { useState } from "react";

import { Button } from "@ui/shadCN/component/button";
import { PageTitleUpdater } from "@ui/PageTitleUpdater";

import type { InitiativeByLocation } from "pages/monitoring/types/initiative";
import { InitiativesSearch } from "pages/monitoring/outlets/topicsAdmin/InitiativesSearch";
import { TopicsList } from "pages/monitoring/outlets/topicsAdmin/TopicsList";
import { AddTopics } from "pages/monitoring/outlets/topicsAdmin/AddTopics";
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

        <div className="p-4 bg-background rounded-lg flex flex-col gap-4">
          {!currentInitiative ? (
            uiText.topicsList.noInitiative
          ) : (
            <>
              <Button
                className="self-end mb-2"
                variant="outline"
                title={uiText.mainHeader.uploadTopicBtn.title(addNewTopics)}
                aria-label={uiText.mainHeader.uploadTopicBtn.title(
                  addNewTopics,
                )}
                onClick={() => setAddNewTopics((prv) => !prv)}
              >
                {uiText.mainHeader.uploadTopicBtn.label(addNewTopics)}
              </Button>

              {addNewTopics ? (
                <AddTopics toInitiative={currentInitiative} />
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
