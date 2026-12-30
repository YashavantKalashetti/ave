import sachinPhoto from "../../images/sachin-bilagi.jpg"
import instagram from "../../images/social-media/instagram.jpg"
import facebook from "../../images/social-media/facebook.png"
import email from "../../images/social-media/email.jpg"

import {useContext,useEffect,useState,useRef} from 'react'
import {AuthContext} from '../../contexts/AuthContext'
import AboutEditor from './AboutEditor'

    const defaults = [
      {
        _id:'mahesh',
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
        _id:'sachin',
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
  
function MemberCard({admin,children,tilt}) {
    const [open,setOpen]=useState(false)
    const [hover,setHover]=useState(false)
    const available=Boolean(admin.instagramURL || admin.email || admin.linkedinURL)
    const flipped=available && (open || hover)
    const card=useRef(null)
    useEffect(()=>{
        if (!tilt || !available || !window.IntersectionObserver) return
        const node=card.current
        const observer=new IntersectionObserver(([entry])=>{
            if (entry.intersectionRatio<0.55) return
            observer.disconnect()
            node.classList.add('team-tilt-once')
        },{threshold:0.55})
        observer.observe(node)
        return ()=>observer.disconnect()
    },[tilt,available])
    const label=(flipped?'Show photo of ':'Show contact details for ')+admin.fullName
    const toggle=()=>{
        setHover(false)
        setOpen(!flipped)
    }
    return <div ref={card} className="card--container team-flip"
        onPointerLeave={()=>setHover(false)}
        onKeyDown={event=>{if(event.key==='Escape'){setOpen(false);setHover(false)}}}>
        {available && <button type="button" className={tilt ? "team-flip-button team-tilt-control" : "team-flip-button team-tab"} title={label}
            aria-label={label} aria-expanded={flipped} onClick={toggle}>
            {!tilt && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 5l7 7-7 7"/>
            </svg>}
        </button>}
        <div className="card" data-flipped={flipped}
            onPointerEnter={e=>{if(e.pointerType==='mouse' && !open)setHover(true)}}
            onClick={e=>{if(available && !e.target.closest('a'))toggle()}}>
            <div className="card__side front-side" aria-hidden={flipped}>
                <img className="member--image" src={admin.profileImageURL} alt={admin.fullName}/>
            </div>
            <div className="card__side card__side--back" aria-hidden={!flipped} inert={flipped?undefined:''}>
                {children}
            </div>
        </div>
    </div>
}

    const Members = ({ allAdmins, canEdit, onSave, onRemove }) => {
      if (!Array.isArray(allAdmins)) {
        return <h1>No members exist</h1>; 
      }
  
      return (
        <div style={{margin:"10px"}}>
          {allAdmins.map((admin, index) => (
            <div className="row" key={admin._id}>
              <div className="col-md-4 mt-3">
                <div className="container mt-2 mb-2" style={{ display: 'flex', flexDirection: 'column', padding: '5px' }}>
                  <div className="container m-2">
                    <MemberCard admin={admin} tilt={index%2===1}>
                          <div id="zoom" style={{ backdropFilter: 'blur(100px)', padding: '2vw', borderRadius: '15px' }}>
                            {admin.instagramURL.length !== 0 && (
                              <a href={admin.instagramURL} target="_blank" rel="noopener noreferrer">
                                <img className="socialmedia" src={instagram} alt="Instagram Link" />
                              </a>
                            )}
                            {admin.facebookURL && admin.facebookURL.length !== 0 && (
                              <a href={admin.linkedinURL} target="_blank" rel="noopener noreferrer">
                                <img className="socialmedia" src={facebook} alt="LinkedIn Link" />
                              </a>
                            )}
                            {admin.email && admin.email.length !== 0 && (
                              <a href={`mailto:${admin.email}`} target="_blank" rel="noopener noreferrer">
                              <img className="socialmedia" src={email} alt="Email Link" />
                            </a>
                            )}
                            
                          </div>
                    </MemberCard>
                  </div>
                </div>
              </div>
  
              <div className="col-md-7 mt-3" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h2>{admin.fullName}</h2>
                <h5>{admin.role}</h5> <br />
                <p style={{whiteSpace:'pre-line',overflowWrap:'anywhere'}}>{admin.roleDescription}</p>
                {canEdit && <AboutEditor section={admin} onSave={onSave} onRemove={onRemove}/>}
              </div>
            </div>

          ))}
        </div>
      );
    };
  
const TeamMembers = () => {
    const {user}=useContext(AuthContext)
    const [notice,setNotice]=useState('')
    const [content,setContent]=useState(null)
    const [failed,setFailed]=useState(false)
    useEffect(()=>{
        const controller=new AbortController()
        fetch('/api/about',{signal:controller.signal,cache:'no-store'}).then(async response=>{
            if (!response.ok) throw Error()
            const {sections}=await response.json()
            setContent(Object.fromEntries(sections.map(section=>[section._id,section])))
        }).catch(()=>{if (!controller.signal.aborted) setFailed(true)})
        return ()=>controller.abort()
    },[])
    const canEdit=user?.isAdmin && !!content
    const heading=content?.heading || {_id:'heading',heading:'Our Team'}
    const save=section=>setContent(current=>({...current,[section._id]:section}))
    const remove=(id,warning)=>{
        save({_id:id,removed:true})
        setNotice(warning || 'Team member deleted.')
    }
    const allAdmins=content ? [
        ...defaults.map(profile=>({...profile,...content[profile._id]})),
        ...Object.values(content).filter(item=>item._id!=='heading' && !defaults.some(p=>p._id===item._id))
    ].filter(item=>!item.removed) : []
    return (
      <div className="mt-3 mb-3">
        <div style={{display:"flex",justifyContent:"center",alignItems:"center"}}>
            <h1 style={{borderBottom:"2px solid black"}}>{heading.heading}</h1>
        </div>

        {canEdit && <AboutEditor section={heading} onSave={save}/>}
        {user?.isAdmin && failed && <p role="alert">Could not load saved profiles. Refresh to edit.</p>}
        {canEdit && <AboutEditor onSave={save}/>}
        {canEdit && notice && <p role="status">{notice}</p>}
        {failed && !canEdit && !user?.isAdmin && <p>Unable to load team members. Please refresh.</p>}
        <Members onRemove={remove} allAdmins={allAdmins} canEdit={canEdit} onSave={save}/>
      </div>
    );
  };
  
  export default TeamMembers;
  