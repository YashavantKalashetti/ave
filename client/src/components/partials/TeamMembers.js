import sachinPhoto from "../../images/sachin-bilagi.jpg"
import instagram from "../../images/social-media/instagram.jpg"
import facebook from "../../images/social-media/facebook.png"
import email from "../../images/social-media/email.jpg"

const TeamMembers = () => {
    const allAdmins = [
      {
        profileImageURL:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTMTF9k1U65H6_EdFJxFtr3-SskyDfoKD7GRwZQGyDVYw&s",
        instagramURL: "https://www.instagram.com/mahesh_hadalgi/",
        fullName: "Mahesh G Hadalgi",
        role: "Co-Founder & Managing Partner",
        roleDescription: `As Co-Founder and Managing Partner of AVE Construction and Interiors, Mahesh Hadalgi leads business development, client relationships, project planning and overall execution.

With a vision to deliver exceptional spaces through thoughtful planning, innovative design and quality construction, he focuses on understanding each client's requirements and transforming their ideas into reality.

He believes every successful project begins with proper planning, transparent communication and a commitment to quality. From initial consultation and design development to construction and final execution, he strives to ensure every project reflects functionality, aesthetics and long-term value.

His leadership is driven by client satisfaction, professional excellence and building lasting relationships through trust and quality.`,
        email:"maheshhadalgi@gmail.com"
      },
      {
        profileImageURL: sachinPhoto,
        instagramURL: "https://www.instagram.com/im.sachin46",
        fullName: "Sachin S Bilagi",
        role: "Co-Founder & Managing Partner",
        roleDescription: `As Co-Founder and Managing Partner of AVE Construction and Interiors, Mahesh Hadalgi leads business development, client relationships, project planning and overall execution.

With a vision to deliver exceptional spaces through thoughtful planning, innovative design and quality construction, he focuses on understanding each client's requirements and transforming their ideas into reality.

He believes every successful project begins with proper planning, transparent communication and a commitment to quality. From initial consultation and design development to construction and final execution, he strives to ensure every project reflects functionality, aesthetics and long-term value.

His leadership is driven by client satisfaction, professional excellence and building lasting relationships through trust and quality.`,
        email:"sachinsb7754@gmail.com"
      }
    ];
  
    const Members = ({ allAdmins }) => {
      if (!Array.isArray(allAdmins)) {
        return <h1>No members exist</h1>; 
      }
  
      return (
        <div style={{margin:"10px"}}>
          {allAdmins.map((admin, index) => (
            <div className="row" key={index}>
              <div className="col-md-4 mt-3">
                <div className="container mt-2 mb-2" style={{ display: 'flex', flexDirection: 'column', padding: '5px' }}>
                  <div className="container m-2">
                    <div className="card--container">

                      <div className="card">

                        <div className="card__side front-side " >
                            <img className="member--image" src={admin.profileImageURL} alt="profile-image" />
                        </div>
  
                        <div className="card__side card__side--back">
                          <div id="zoom" style={{ backdropFilter: 'blur(100px)', padding: '2vw', borderRadius: '15px' }}>
                            {admin.instagramURL.length !== 0 && (
                              <a href={admin.instagramURL} target="_blank">
                                <img className="socialmedia" src={instagram} alt="Instagram Link" />
                              </a>
                            )}
                            {admin.facebookURL && admin.facebookURL.length !== 0 && (
                              <a href={admin.linkedinURL} target="_blank">
                                <img className="socialmedia" src={facebook} alt="LinkedIn Link" />
                              </a>
                            )}
                            {admin.email && admin.email.length !== 0 && (
                              <a href={`mailto:${admin.email}`} target="_blank">
                              <img className="socialmedia" src={email} alt="Email Link" />
                            </a>
                            )}
                            
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
  
              <div className="col-md-7 mt-3" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h2>{admin.fullName}</h2>
                <h5>{admin.role}</h5> <br />
                <p>{admin.roleDescription}</p>
              </div>
            </div>

          ))}
        </div>
      );
    };
  
    return (
      <div className="mt-3 mb-3">
        <div style={{display:"flex",justifyContent:"center",alignItems:"center"}}>
            <h1 style={{borderBottom:"2px solid black"}}>Our Team</h1>
        </div>

        <Members allAdmins={allAdmins} />
      </div>
    );
  };
  
  export default TeamMembers;
  