import { Route, Routes, useLocation } from "react-router-dom";
import Choose from "../pages/Choose";
import Header from "../components/Header";
import Footer from "../components/Footer";
import NavigationLoader from "../components/NavigationLoader";
import ErrorBoundary from "../components/ErrorBoundary";
import Index from "../pages/Index";
import Profile from "../pages/Profile";
import CostEstimationForm from "../pages/CostEstimation/CostEstimationForm";
import CostEstimationResult from "../pages/CostEstimation/CostEstimaitonResult";
import BlueprintForm from "../pages/Blueprint/BlueprintForm";
import BlueprintResult from "../pages/Blueprint/BlueprintResult";
import Dalali from "../pages/Dalali/Dalali";
import ThreeDHomeResult from "../pages/ThreeDhome/ThreeDhomeResult";
import Auth from "../pages/Auth/Auth";
import AuthCallback from "../components/AuthCallBack";
import ThreeDHomeForm from "../pages/ThreeDhome/ThreeDHomeForm";
import PropertyDetailsPage from "../pages/PropertyDetails/PropertyDetailsPage";
import MyListingsView from "../pages/MyListings/MyListingsView";
import { EditProfile } from "../pages/Editprofile";

const Approute = () => {
  const location = useLocation();
  const isDalali = location.pathname === "/dalali";
  const isHome = location.pathname === "/";

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
        <NavigationLoader />
        {!isDalali && <Header />}

        <main className={`grow w-full ${isHome || isDalali ? "" : "pt-28"}`}>
          <Routes>
            <Route element={<Index />} path="/" />
            <Route element={<Choose />} path="/choose" />


///profile 


            <Route element={<Profile></Profile>} path="/profile"></Route>
            <Route element={<EditProfile></EditProfile>} path="/profile/edit"></Route>




///cost estimation 


            <Route
              element={<CostEstimationForm></CostEstimationForm>}
              path="/cost-estimation"
            />
            <Route
              element={<CostEstimationResult></CostEstimationResult>}
              path="/cost-estimationresult"
            />



            ///blueprint


            <Route
              element={<BlueprintForm></BlueprintForm>}
              path="/blueprint"
            ></Route>
            <Route
              element={<BlueprintResult></BlueprintResult>}
              path="/blueprint/result"
            ></Route>


            ///dalali 



            <Route element={<Dalali />} path="/dalali" />
            <Route element={<PropertyDetailsPage />} path="/property/:id" />
            <Route element={<MyListingsView />} path="/my-listings" />





            ///3dhome
            <Route
              element={<ThreeDHomeForm></ThreeDHomeForm>}
              path="/3d-home"
            ></Route>
            <Route
              element={<ThreeDHomeResult></ThreeDHomeResult>}
              path="/3d-homeresult"
            ></Route>



            <Route element={<Auth />} path="/login" />
            <Route element={<Auth />} path="/auth" />
            <Route element={<AuthCallback />} path="/auth/callback" />

          </Routes>
        </main>

        {!isDalali && <Footer />}
      </div>
    </ErrorBoundary>
  );
};

export default Approute;
