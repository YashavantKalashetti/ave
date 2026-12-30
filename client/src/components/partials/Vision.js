import endToEndPicture   from "../../images/vision-images/end to end construction.jpeg"
import interiorPicture   from "../../images/vision-images/interior design experrise.jpeg"
import pricingPicture    from "../../images/vision-images/transparent pricing.jpeg"
import materialPicture   from "../../images/vision-images/premium quality material.jpeg"
import onTimePicture     from "../../images/vision-images/on-time delivery.jpeg"

const cards = [
    {
        img: endToEndPicture,
        title: 'END-TO-END CONSTRUCTION',
        desc: 'From planning and approvals to construction and handover, we manage every stage under one roof.',
    },
    {
        img: interiorPicture,
        title: 'INTERIOR DESIGN EXPERTISE',
        desc: 'Elegant, functional, and personalized interiors crafted to match your lifestyle and vision.',
    },
    {
        img: pricingPicture,
        title: 'TRANSPARENT PRICING',
        desc: 'No hidden costs. Detailed quotations and complete cost clarity from day one.',
    },
    {
        img: materialPicture,
        title: 'QUALITY MATERIALS',
        desc: 'We source only trusted brands and high-grade materials to ensure durability and excellence.',
    },
    {
        img: onTimePicture,
        title: 'ON-TIME DELIVERY',
        desc: 'Structured project management ensures timely completion without compromising quality.',
    },
];

const titleStyle = {
    margin: '17px 12px 20px',
    textAlign: 'center',
    fontSize: '1.08rem',
    fontWeight: 700,
    letterSpacing: '0.05em',
    lineHeight: 1.35,
    color: '#000000',
};

const descWrapStyle = {
    width: '100%',
    maxWidth: '100%',
    padding: '0 8px',
    display: 'flex',
    justifyContent: 'center',
    flex: 1,
};

const descStyle = {
    margin: 0,
    textAlign: 'center',
    fontSize: '0.88rem',
    lineHeight: 1.65,
    color: '#000000',
};

const Vision = () => {
    return (
        <div style={{ background: '#ffffff' }}>
            <style>{`
                .vision--card {
                    transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s ease;
                }
                .vision--card:hover {
                    transform: scale(1.09) translateY(-6px);
                    box-shadow: 0 16px 40px rgba(0,0,0,0.13);
                    z-index: 2;
                    position: relative;
                }
            `}</style>
            <div className="vision--container">
                <div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "20px 0px 0px" }}>
                        <h2 style={{ padding: "10px", borderBottom: "2px solid #c8a96e", textAlign: "center", color: '#1d1d1f' }}><span aria-hidden="true" style={{color:"#c8a96e"}}>★</span> OUR COMMITMENT TO EXCELLENCE</h2>
                        <p style={{ color: "#6e6e73", fontSize: "clamp(0.9rem, 1.5vw, 1.05rem)", textAlign: "center", maxWidth: 9999, margin: "12px 0 0", lineHeight: 1.65, whiteSpace: "nowrap" }}>
                            Delivering premium construction and luxury interiors with transparency, quality and commitment.
                        </p>
                    </div>
                </div>
                <div style={{ margin: "10px 16px" }}>
                    <div className="vision--card--container">
                        {cards.map(({ img, title, desc }) => (
                            <div key={title} className="vision--card">
                                <img className="vision--picture" src={img} alt={title} />
                                <h5 style={titleStyle}>{title}</h5>
                                <div style={descWrapStyle}>
                                    <p style={descStyle}>{desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Vision;
