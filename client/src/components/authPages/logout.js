import { endSession } from '../../utils/adminAuth'
import { toast } from 'react-toastify'
import { useContext } from 'react'
import { AuthContext } from "../../contexts/AuthContext";


const Logout = () => {

    const { dispatch } = useContext(AuthContext)

    async function logoutUser() {
        try { await endSession() }
        catch { toast.error('Sign out failed. Please retry.'); return }
        dispatch({type : 'LOGOUT'})
    }

    return (
        <div className="root-layout">
            <li onClick={logoutUser}>Logout</li>
        </div>
    );
}

export default Logout;
