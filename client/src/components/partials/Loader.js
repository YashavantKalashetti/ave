import Loader from "react-js-loader"

const Loading = ({bgColor, color, title="Requesting"}) => {
    return ( 
        <>
            <div className="item dflex-jac" style={{marginTop:"25%"}} >
                <Loader type="bubble-top" bgColor={bgColor} color={color} title={title} size={30} />
            </div>
        </>
     );
}
 
export default Loading;