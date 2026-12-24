import { createRouter } from "@solidjs/router";
import Home from "./_components/Home";
import PrivacyPolicy from "./_components/PrivacyPolicy";
import TermsOfService from "./_components/TermsOfService";
import ResizerPage from "./_components/ResizerPage";
import BgRemoverPage from "./_components/BgRemoverPage";

export const Router = createRouter({
  routes: [
    { path: "/", component: Home },
    { path: "/resizer", component: ResizerPage },
    { path: "/bg-remover", component: BgRemoverPage },
    { path: "/privacy", component: PrivacyPolicy },
    { path: "/terms", component: TermsOfService },
  ],
});

export const { paths } = Router;
