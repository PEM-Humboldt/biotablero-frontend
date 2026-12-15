import { monitoringAPI } from "pages/monitoring/api/core";

export async function sendReportDownloadReason(
  description: string,
  data: string,
) {
  const res = await monitoringAPI({
    type: "post",
    endpoint: "Reports",
    options: { data: { description, data } },
  });

  return res;
}
