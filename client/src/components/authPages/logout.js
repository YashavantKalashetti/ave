import { useContext } from 'react'
import { AuthContext } from "../../contexts/AuthContext";


const Logout = () => {

    const { dispatch } = useContext(AuthContext)

    function logoutUser() {
        dispatch({type : 'LOGOUT'})
    }
    
    return ( 
        <div className="root-layout">
            <li onClick={logoutUser}>Logout</li>
        </div>
    );
}
 
export default Logout;
