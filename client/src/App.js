import { Route, createBrowserRouter, createRoutesFromElements, RouterProvider, Navigate} from "react-router-dom";
import HomeLayout from "./components/HomeLayout";
import Project from "./components/projectPages/Project";
import Tours from './components/Tours';
import AllProjects from "./components/projectPages/AllProjects";
import { useContext } from "react";
import { AuthContext } from "./contexts/AuthContext";
import NotFound from "./ErrorsAndLoaders/NotFound";

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Advertisement from "./components/Advertisement";
import MainPage from "./components/MainPage";
import Careers, { CareerApplications } from "./components/Careers";
import AdminSignUp from "./components/authPages/AdminSignUp";
import AdminLayout from "./components/AdminLayout";
import AdminSignIn from "./components/authPages/AdminSignIn";
import AddNewProject from "./components/adminPages/AddNewProject";
import CustomerQuotations from "./components/adminPages/Quotation";
import IndividualQuotation from "./components/adminPages/IndividualQuotation";
import FileUpload from "./components/adminPages/UploadFilesToProject";
import ManagePartners from "./components/adminPages/ManagePartners";
import ManageFeatured from "./components/adminPages/ManageFeatured";
import ManageTestimonials from "./components/adminPages/ManageTestimonials";
import ManageProjects from "./components/adminPages/ManageProjects";
import ManageBOQ from "./components/adminPages/ManageBOQ";
import CompleteBOQ from "./components/adminPages/CompleteBOQ";
import BoqBuilder from "./components/adminPages/BoqBuilder";
import BoqPrint from "./components/adminPages/BoqPrint";
import QuoteDashboard from "./components/adminPages/quotes/QuoteDashboard";
import VillaQuoteGenerator from "./components/adminPages/quotes/VillaQuoteGenerator";
import VillaQuotePrint from "./components/adminPages/quotes/VillaQuotePrint";
import InteriorDashboard from "./components/adminPages/interiors/InteriorDashboard";
import InteriorBuilder from "./components/adminPages/interiors/InteriorBuilder";
import InteriorMasters from "./components/adminPages/interiors/InteriorMasters";
import InteriorPrint from "./components/adminPages/interiors/InteriorPrint";
import AboutPage from "./components/AdbouPage";


function App() {

  const { user, authLoading } = useContext(AuthContext)

  if (authLoading) {
    return null
  }

  const router = createBrowserRouter(
    createRoutesFromElements(
        <Route path='/' element={<HomeLayout />}>
          
            <Route path="/" element={<MainPage/>}></Route>
            <Route path="/projects" errorElement={<h1>No such project exists</h1>}> 
              <Route index element={<AllProjects/>}/>
              <Route path=":id" element={<Project/>} />
            </Route>
            <Route path="/advertisement" element={<Advertisement/>}/>
            <Route path="/careers" element={<Careers/>}></Route>
            <Route path="/tours" element={<Tours/>}/>

            <Route path="/about" element={<AboutPage/>}></Route>


          <Route path="admin">
              <Route path="login" element={!user?.isAdmin ? <AdminSignIn /> : <Navigate to='/' />}></Route>
              <Route path="signup" element={!user?.isAdmin ? <AdminSignUp /> : <Navigate to='/' />}></Route>

              <Route element={user?.isAdmin ? <AdminLayout/> : <Navigate to="/admin/login" />}>
                <Route path="add-project" element={<AddNewProject/>}></Route>
                <Route path="projects" element={<ManageProjects/>}></Route>
                <Route path="tours" element={<Tours admin/>}/>
                <Route path="add-photos/:id" element={<FileUpload/>}></Route>
                <Route path="quotations">
                  <Route index element={<CustomerQuotations/>}></Route>
                  <Route path=":id" element={<IndividualQuotation/>}></Route>
                </Route>
                <Route path="quotes">
                  <Route index element={<QuoteDashboard/>}></Route>
                  <Route path="new" element={<VillaQuoteGenerator/>}></Route>
                  <Route path=":id/print" element={<VillaQuotePrint/>}></Route>
                  <Route path=":id" element={<VillaQuoteGenerator/>}></Route>
                </Route>
                <Route path="interiors">
                  <Route index element={<InteriorDashboard/>}></Route>
                  <Route path="new" element={<InteriorBuilder/>}></Route>
                  <Route path="masters" element={<InteriorMasters/>}></Route>
                  <Route path=":id/print" element={<InteriorPrint/>}></Route>
                  <Route path=":id" element={<InteriorBuilder/>}></Route>
                </Route>
                <Route path="complete-boq" element={<CompleteBOQ/>} />
                <Route path="boq">
                  <Route index element={<ManageBOQ/>}></Route>
                  <Route path="new" element={<BoqBuilder/>}></Route>
                  <Route path=":id/print" element={<BoqPrint/>}></Route>
                  <Route path=":id" element={<BoqBuilder/>}></Route>
                </Route>
                <Route path="careers" element={<CareerApplications/>}/>
                <Route path="partners" element={<ManagePartners/>}></Route>
                <Route path="testimonials" element={<ManageTestimonials/>}></Route>
                <Route path="featured" element={<ManageFeatured/>}></Route>
              </Route>
          </Route>

          <Route path="*" element={<NotFound/>}></Route>
      
        </Route>

    )
  )


return (
  <>
  <RouterProvider router={router}/>
  <ToastContainer />
  </>
);

}

export default App;
