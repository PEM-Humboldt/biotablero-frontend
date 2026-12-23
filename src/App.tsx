import { RouterProvider } from "react-router";
import { routes } from "Routes";

import "core/styles/main.css";
import "core/styles/legacy.css";

export function App() {
  return (
    <RouterProvider router={routes} />
  );
}
