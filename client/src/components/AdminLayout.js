import NavBar from "./partials/NavBar";
import { Outlet } from "react-router-dom";
import Footer from "./partials/Footer";

const AdminLayout = () => {

    return ( 
        <div className="root-layout" style={{backgroundColor:"#faf9e3"}}>
            <div className="main-layout">
                    <Outlet/>
            </div>
        </div>
    );
}
 
export default AdminLayout;