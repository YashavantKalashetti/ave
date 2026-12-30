import { Link } from "react-router-dom";
import React, { useState } from "react";

const FaqsSection = () => {
  const [selectedFaq, setSelectedFaq] = useState(null);
  const faqs = [
    {
      q: "What services does AVE Construction & Interiors provide?",
      a: "We provide complete end-to-end construction and interior solutions, including 2D floor plans, 3D designs, elevation designs, civil construction, interiors, and turnkey projects.",
    },
    {
      q: "Can you handle interior work along with construction?",
      a: "Yes. Our turnkey services can include modular kitchen, wardrobes, false ceiling, electrical, painting, furniture, lighting, and other interior finishing works.",
    },
    {
      q: "Do you take complete turnkey projects?",
      a: "Yes. We manage the entire project from planning and design to construction, interiors, finishing, and final handover, providing a single point of coordination.",
    },
    {
      q: "What are your construction packages?",
      a: "We offer Standard, Premium, and Luxury packages, each with different material specifications, brands, finishes, and features to suit different budgets and requirements.",
    },
    {
      q: "Can I customize my construction package?",
      a: "Absolutely. Our packages can be customized based on your design preferences, material choices, budget, and specific project requirements.",
    },
    {
      q: "How can I get a quotation for my project?",
      a: "Share your site details, plot dimensions, floor plan or requirements, and preferred package with us. Our team will understand your needs and prepare a detailed quotation based on the project scope and specifications.",
    },
    {
      q: "How do you ensure quality?",
      a: "We focus on proper planning, quality materials, skilled workmanship, site supervision, and stage-wise quality checks throughout the project.",
    },
  ];

  const handleOpenAnswer = (index) => {
    setSelectedFaq(selectedFaq === index ? null : index);
  };

  return (
    <section className="leading-relaxed mx-auto px-4 md:px-8" style={{ margin: 0, maxWidth: '100%', padding: '16px 20px 56px', background: '#ffffff' }}>
      <div id="questions" className="faq--container">
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div className="text-center">
        <div style={{display: "flex", justifyContent: "center"}}> <h1 style={{padding: "10px", borderBottom:"2px solid #c8a96e", color: '#1d1d1f', margin: 0}}>Frequently Asked Questions</h1> </div>
        <h5 style={{ color: '#6e6e73', maxWidth: '42rem', margin: '10px auto 0' }} className="text-lg">
          Answered all frequently asked questions. Still confused? Feel free to
         <b> <Link to="/#enquiry" style={{textDecoration:"none", color: '#c8a96e'}}> contact us</Link></b>.
        </h5>

      </div>
      <div className="mt-3 max-w-2xl mx-auto" style={{display:"flex",flexDirection:"column",textAlign:"center", paddingBottom: 24, marginTop: 16}}>
        {faqs.map((item, index) => (
          <div
            className="space-y-3 mb-2 overflow-hidden faq--element" style={{ borderBottom: '1px solid #d2d2d7' }}
            key={index}
          > 
            <h4 className="m-0">
              <button type="button" className="faq-question" aria-expanded={selectedFaq === index}
                aria-controls={`faq-answer-${index}`} onClick={() => handleOpenAnswer(index)}>
                <span>{item.q}</span>
                <span aria-hidden="true">+</span>
              </button>
            </h4>
            <div
              id={`faq-answer-${index}`}
              aria-hidden={selectedFaq !== index}
              className="faq-answer"
              style={{
                gridTemplateRows: selectedFaq === index ? "1fr" : "0fr",
                opacity: selectedFaq === index ? 1 : 0,
              }}
            >
              <div style={{overflow: 'hidden'}}>
                <p style={{ color: '#6e6e73', margin: '0 0 14px' }}>{item.a}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
        </div>
      </div>
    </section>
  );
};

export default FaqsSection;
