import { NavLink, Outlet } from "react-router-dom";
import Logout from "./authPages/logout";
import { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";


const RootLayout = () => {

    const { user } = useContext(AuthContext)

    return ( 
        <div className="root-layout">
            <header>
                <nav>
                    <h1>Router</h1>
                    { user ? (<>
                        <NavLink to="/">Home</NavLink>
                        <NavLink to="/services">Services</NavLink>
                        <NavLink to="/projects">Projects</NavLink>
                        <NavLink to="/contact">Contact</NavLink>
                        <Logout/>
                    </>) :
                    (
                        !user &&
                        <>
                        <NavLink to="/auth/signin">Login in</NavLink>
                        <NavLink to="/auth/signup">SignUp</NavLink>
                        </>
                    )
                    }
                </nav>
            </header>

            <main>
                <Outlet />
            </main>

            <footer>
                <div>CopyRight @www</div>
            </footer>
        </div>
    );
}
 
export default RootLayout;