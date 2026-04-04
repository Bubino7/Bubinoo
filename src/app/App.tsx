import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { Shell } from "./Shell";
import { HomePage } from "../pages/HomePage";
import { ProjectsPage } from "../pages/ProjectsPage";
import { HighlightsPage } from "../pages/HighlightsPage";
import { MiniGamePage } from "../pages/MiniGamePage";
import { ContactPage } from "../pages/ContactPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Shell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "projects", element: <ProjectsPage /> },
      { path: "highlights", element: <HighlightsPage /> },
      { path: "minigame", element: <MiniGamePage /> },
      { path: "contact", element: <ContactPage /> }
    ]
  },
  { path: "/home", element: <Navigate to="/" replace /> }
]);

export function App() {
  return <RouterProvider router={router} />;
}
