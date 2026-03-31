import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppLayout } from "../components/AppLayout";
import { IntroPage } from "../pages/IntroPage";
import { HomePage } from "../pages/HomePage";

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
      }
    ]
  }
]);

export function App() {
  return <RouterProvider router={router} />;
}