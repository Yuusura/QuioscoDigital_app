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
    path: "/register",
    lazy: lazyPage(() => import("../pages/register/Register.page.jsx")),
  },
  {
    path: "/forgot-password",
    lazy: lazyPage(() => import("../pages/login/ForgotPassword.page.jsx")),
  },
  {
    path: "/reset-password",
    lazy: lazyPage(() => import("../pages/login/ResetPassword.page.jsx")),
  },
  {
    Component: AppLayout,
    children: [
      {
        index: true,
        lazy: lazyPage(() => import("../pages/home/Home.page.jsx")),
      },
      {
        path: "/saved",
        lazy: lazyPage(() => import("../pages/saved/Saved.page.jsx")),
      },
      {
        path: "/profile",
        lazy: lazyPage(() => import("../pages/profile/Profile.page.jsx")),
      },
      {
        path: "/:newspaper",
        lazy: lazyPage(() => import("../pages/newspaper/Newspaper.page.jsx")),
      },
    ],
  },
]);
