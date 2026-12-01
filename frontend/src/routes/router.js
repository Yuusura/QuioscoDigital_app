import { createBrowserRouter } from "react-router";
import AppLayout from "../layouts/AppLayout.jsx";

const lazyPage = (importPage) => async () => {
  const { default: Component } = await importPage();
  return { Component };
};

export const router = createBrowserRouter([
  {
    path: "/login",
    lazy: lazyPage(() => import("../pages/login/Login.page.jsx")),
  },
  {
    path: "/logout",
    lazy: lazyPage(() => import("../pages/logout/Logout.page.jsx")),
  },
  {
    path: "/register",
    lazy: lazyPage(() => import("../pages/register/Register.page.jsx")),
  },
  {
    Component: AppLayout,
    children: [
      {
        index: true,
        lazy: lazyPage(() => import("../pages/home/Home.page.jsx")),
      },
      {
        path: "saved",
        lazy: lazyPage(() => import("../pages/saved/Saved.page.jsx")),
      },
      {
        path: "for-you",
        lazy: lazyPage(() => import("../pages/forYou/ForYou.page.jsx")),
      },
      {
        path: ":newspaper",
        lazy: lazyPage(() => import("../pages/newspaper/Newspaper.page.jsx")),
      },
    ],
  },
]);