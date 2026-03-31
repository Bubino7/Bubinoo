import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppLayout } from "../components/AppLayout";
import { IntroPage } from "../pages/IntroPage";
import { HomePage } from "../pages/HomePage";
import { ProjectsPage } from "../pages/ProjectsPage";
import { HighlightsPage } from "../pages/HighlightsPage";
import { MiniGamePage } from "../pages/MiniGamePage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <IntroPage />
      },
      {
        path: "home",
        element: <HomePage />
      },
      {
        path: "projects",
        element: <ProjectsPage />
      },
      {
        path: "highlights",
        element: <HighlightsPage />
      },
      {
        path: "minigame",
        element: <MiniGamePage />
      }
    ]
  }
]);

export function App() {
  return <RouterProvider router={router} />;
}
