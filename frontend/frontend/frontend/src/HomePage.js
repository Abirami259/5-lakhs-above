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
    width: '50px',
    height: '50px',
    backgroundColor: '#3A8DFF',
    color: 'white',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.8rem',
    fontWeight: 'bold',
    textDecoration: 'none',
    boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
    zIndex: 10,
    transition: 'transform 0.2s ease',
  };

  return (
    <div style={pageStyle}>

      {/* UPDATED: The href now points to the original filename */}
      <a 
        href="/assets/5 lakhs-workflow.pdf" 
        download="Purchase_Workflow_Procedure.pdf"
        style={helpButtonStyle}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        title="Download Procedure Guide"
      >
        ?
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

      <div style={sectionContainerStyle}>
        <DeveloperCard
            name="Kanishkar S"
            email="kanishkark127@gmail.com"
            department="Computer Science and Engineering"
            imageUrl={kanishkarImg}
        />
        <DeveloperCard
            name="Maheswary Meena K"
            // UPDATED: Email address is now correct
            email="maheswarymeenakct@gmail.com"
            department="Computer Science and Engineering"
            imageUrl={meenaImg}
        />
      </div>
    </div>
  );
}

function LoginCard({ title, description, to, icon, iconBgColor }) {
  return (
    <Link
      to={to}
      style={{
        width: '320px',
        minHeight: '320px',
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
        padding: '2rem',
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
          width: '90px',
          height: '90px',
          backgroundColor: iconBgColor,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '3rem',
          marginBottom: '1.5rem',
          boxShadow: `0 0 15px ${iconBgColor}80`,
        }}
      >
        {icon}
      </div>
      <h3 style={{ fontSize: '1.7rem', fontWeight: '700', margin: '0 0 0.5rem 0' }}>{title}</h3>
      <p style={{ color: '#AFC9FF', fontSize: '1rem', margin: 0 }}>{description}</p>
    </Link>
  );
}

function DeveloperCard({ name, email, department, imageUrl }) {
    return (
        <div
            style={{
                width: '360px',
                backgroundColor: '#162E4D',
                borderRadius: '1.2rem',
                border: '1px solid #415A77',
                boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '2.5rem',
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
                    width: '120px',
                    height: '120px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '3px solid #3A8DFF',
                    marginBottom: '1rem',
                }} 
            />
            <h3 style={{ fontSize: '1.7rem', fontWeight: 'bold', color: '#E0E1DD', margin: '0.5rem 0' }}>{name}</h3>
            <p style={{ fontSize: '1rem', color: '#B0C4DE', margin: '0.2rem 0' }}>Email: {email}</p>
            <p style={{ fontSize: '1rem', color: '#B0C4DE', margin: '0.2rem 0' }}>{department}</p>
        </div>
    );
}

export default HomePage;