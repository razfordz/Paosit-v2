import { useRoutes } from "react-router-dom";
import HomePage from "../pages/HomePage";
import LegalParserPage from "../pages/LegalParserPage";
import MockMatchingDemo from "../pages/MockMatchingDemo";
import OfficerReviewPage from "../pages/OfficerReviewPage";
import PilotDistrictHeatmapDemo from "../pages/PilotDistrictHeatmapDemo";
import PopulationMatchingPage from "../pages/PopulationMatchingPage";

const routes = [
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "/legal-parser",
    element: <LegalParserPage />,
  },
  {
    path: "/population-matching",
    element: <PopulationMatchingPage />,
  },
  {
    path: "/officer-review",
    element: <OfficerReviewPage />,
  },
  {
    path: "/mock-matching-demo",
    element: <MockMatchingDemo />,
  },
  {
    path: "/pilot-district-heatmap-demo",
    element: <PilotDistrictHeatmapDemo />,
  },
];

function AppRoutes() {
  return useRoutes(routes);
}

export default AppRoutes;
