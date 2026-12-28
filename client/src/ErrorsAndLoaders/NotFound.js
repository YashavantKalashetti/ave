import image from '../images/error-404.png'
import { useNavigate } from "react-router-dom";

const NotFound = () => {
    const navigate = useNavigate();
   return ( 
        <div className="root-layout">
            <div className='navigates'>
                <button onClick={()=> navigate(-1, {replace:true})} className='btn btn--dark'>
                    <span>Go Back</span>
                </button>
                <button onClick={()=> navigate('/',{replace:true})} className='btn btn--dark'>
                    <span>Home</span>
                </button>
            </div>
            <div className='error-image'>
                <img src={image} alt="notFound" />
            </div>
        </div>
    );
}
 
export default NotFound;