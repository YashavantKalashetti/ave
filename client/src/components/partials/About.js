import { useNavigate } from "react-router-dom";

const About = () => {
    const navigate = useNavigate();
    return ( 
        <div id="about" style={{ background: '#f5f5f7' }}>
            <div style={{display: "flex", justifyContent: "center"}}> 
            <h2 className="mt-3" style={{padding:"10px",borderBottom:"3px solid"}}>ABOUT US</h2> </div>
            
            <div className="row mt-2" style={{display:"flex",justifyContent:"center",flexWrap:"wrap"}}>

            

            <div className="row" style={{margin:"0px 40px 0px 30px"}}>

                <div className="col-md-5 dflex-jac" >

                        <iframe width="90%" height="55%" src="https://www.youtube-nocookie.com/embed/d7j-bjFiu-c?si=rKSFUG9balMElwBP&amp;controls=0" 
                        title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                        allowfullscreen style={{minHeight:"200px"}}></iframe>

                </div>

                <div className="col-md-7 dflex-jac" style={{padding:"10px 10px",flexDirection:"column"}}>
                    <div className="col-12" style={{height:"600px",display:"flex",justifyContent:"center",alignItems:"center",flexDirection:"column"}}>

                        <h2 className="" style={{color:"#36a854"}}>Why we are the best</h2>
                        <div>
                            Web Constructions is a prominent player in the construction and real estate sector, recognized for its commitment to delivering
                            top-notch projects and shaping modern living spaces. With a diverse portfolio ranging from residential to commercial developments,
                            the company takes pride in its emphasis on quality construction, innovative design, and sustainable practices. Web Constructions 
                            leverages cutting-edge technology and industry expertise to create spaces that meet the evolving needs of clients. The company's dedication
                            to transparency, integrity, and customer satisfaction sets it apart, making Web Constructions a trusted name in the construction and real
                            estate industry. Visit their website at WebConstructions.com to explore their projects and witness their unwavering commitment to excellence.
                        </div>

                        <button onClick={()=> navigate('/about')} className='btn btn--success m-3'>
                            <span>Know More</span>
                        </button>

                        </div>
                </div>

            </div>
                
            </div>

        </div>
     );
}
 
export default About;