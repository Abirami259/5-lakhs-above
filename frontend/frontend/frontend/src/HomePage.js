import React from 'react';
import { Link } from 'react-router-dom';

// Import your pictures from the src/images folder
import kanishkarImg from './images/kanipic.jpg';
import meenaImg from './images/meenapic.jpg';

function HomePage() {
  const pageStyle = {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: '4rem 2rem',
    background: `
      linear-gradient(135deg, #0D1B2A 0%, #1B2A47 60%, #415A77 100%)
    `,
    color: 'white',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    position: 'relative',
  };

  const headerStyle = {
    textAlign: 'center',
    fontSize: '4rem',
    fontWeight: '800',
    color: 'white',
    textShadow: '0 0 10px rgba(0,0,0,0.6)',
    marginBottom: '4rem',
    userSelect: 'none',
  };

  const sectionContainerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '3.5rem',
    flexWrap: 'wrap',
    width: '100%',
    marginBottom: '4rem',
  };

  const helpButtonStyle = {
    position: 'absolute',
    top: '2rem',
    right: '2rem',
    width: 'auto',
    height: 'auto',
    padding: '0.8rem 1.2rem',
    gap: '8px',
    backgroundColor: '#3A8DFF',
    color: 'white',
    borderRadius: '50px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1rem',
    fontWeight: 'bold',
    textDecoration: 'none',
    boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
    zIndex: 10,
    transition: 'transform 0.2s ease',
  };

  // ADDED: Style for the new "Developed By" heading
  const developerSectionHeaderStyle = {
    fontSize: '2.2rem',
    fontWeight: '600',
    color: '#AFC9FF',
    textAlign: 'center',
    width: '100%',
    marginBottom: '2rem', // Space between heading and cards
    marginTop: '2rem', // Space above the heading
  };


  return (
    <div style={pageStyle}>

      <a
        href="/assets/5 lakhs-workflow.pdf"
        download="Purchase_Workflow_Procedure.pdf"
        style={helpButtonStyle}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        title="Download Procedure Guide"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" style={{ width: '20px', height: '20px' }}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
        <span>Procedure Guide</span>
      </a>

      <header style={headerStyle}>
        Department Purchase Portal
      </header>

      <div style={sectionContainerStyle}>
        <LoginCard
          title="Admin Login"
          description="Manage the complete purchase workflow"
          to="/admin-login"
          icon="🛠️"
          iconBgColor="#3A8DFF"
        />
        <LoginCard
          title="HOD Login"
          description="Review and approve purchase requests"
          to="/hod-login"
          icon="🎓"
          iconBgColor="#0B3D91"
        />
      </div>

      {/* ADDED: "Developed By" heading */}
      <h2 style={developerSectionHeaderStyle}>Developed By</h2>

      <div style={sectionContainerStyle}>
        <DeveloperCard
            name="Kanishkar S"
            email="kanishkark127@gmail.com"
            department="Computer Science and Engineering"
            imageUrl={kanishkarImg}
            batch="2023-2026"
        />
        <DeveloperCard
            name="Maheswary Meena K"
            email="maheswarymeenakct@gmail.com"
            department="Computer Science and Engineering"
            imageUrl={meenaImg}
            batch="2023-2026"
        />
      </div>
    </div>
  );
}

// UPDATED: Increased the size of the Login Cards
function LoginCard({ title, description, to, icon, iconBgColor }) {
  return (
    <Link
      to={to}
      style={{
        width: '380px', // UPDATED: Was 320px
        minHeight: '400px', // UPDATED: Was 320px
        backgroundColor: '#162E4D',
        borderRadius: '1rem',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
        border: '2px solid transparent',
        color: 'white',
        textDecoration: 'none',
        textAlign: 'center',
        transition: 'all 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        padding: '2.5rem', // UPDATED: Was 2rem
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = iconBgColor;
        e.currentTarget.style.transform = 'translateY(-8px)';
        e.currentTarget.style.boxShadow = `0 18px 35px rgba(0, 0, 0, 0.5)`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'transparent';
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.6)';
      }}
    >
      <div
        style={{
          width: '110px', // UPDATED: Was 90px
          height: '110px', // UPDATED: Was 90px
          backgroundColor: iconBgColor,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '4rem', // UPDATED: Was 3rem
          marginBottom: '2rem', // UPDATED: Was 1.5rem
          boxShadow: `0 0 20px ${iconBgColor}80`, // UPDATED: Was 15px
        }}
      >
        {icon}
      </div>
      <h3 style={{ fontSize: '2rem', fontWeight: '700', margin: '0 0 0.5rem 0' }}>{title}</h3>
      <p style={{ color: '#AFC9FF', fontSize: '1.1rem', margin: 0 }}>{description}</p>
    </Link>
  );
}

// UPDATED: Decreased the size of the Developer Cards
function DeveloperCard({ name, email, department, imageUrl, batch }) {
    return (
        <div
            style={{
                width: '320px', // UPDATED: Was 360px
                backgroundColor: '#162E4D',
                borderRadius: '1.2rem',
                border: '1px solid #415A77',
                boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '2rem', // UPDATED: Was 2.5rem
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            }}
            onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 12px 28px rgba(58, 141, 255, 0.2)';
            }}
            onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.3)';
            }}
        >
            <img
                src={imageUrl}
                alt={name}
                style={{
                    width: '100px', // UPDATED: Was 120px
                    height: '100px', // UPDATED: Was 120px
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '3px solid #3A8DFF',
                    marginBottom: '1rem',
                }}
            />
            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#E0E1DD', margin: '0.5rem 0' }}>{name}</h3>
            <p style={{ fontSize: '0.9rem', color: '#B0C4DE', margin: '0.2rem 0' }}>Email: {email}</p>
            <p style={{ fontSize: '0.9rem', color: '#B0C4DE', margin: '0.2rem 0' }}>{department}</p>
            <p style={{ fontSize: '0.9rem', color: '#B0C4DE', margin: '0.2rem 0' }}>Batch: {batch}</p>
        </div>
    );
}

export default HomePage;