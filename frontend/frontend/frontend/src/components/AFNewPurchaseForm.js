import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function NewPurchaseForm({ onNewPurchase, onBack }) {
  const [productName, setProductName] = useState('');
  const [isBuyBack, setIsBuyBack] = useState(false);
  const [estimatedCost, setEstimatedCost] = useState('');
  const [description, setDescription] = useState('');
  const [approvingAuthority, setApprovingAuthority] = useState('Vice Chancellor');

  const generatePurchaseId = (item) => {
    const now = new Date();
    const year = now.getFullYear().toString().slice(2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const dateTime = `${year}${month}${day}${hours}${minutes}${seconds}`;
    
    // Fixed: Added check to prevent crash if item is null or undefined
    const formattedItemName = item ? item.replace(/\s+/g, '-').toLowerCase() : 'unknown-item';
    
    return `DCSE-${formattedItemName}-${dateTime}`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!productName || !estimatedCost) {
      alert('Please fill out all required fields.');
      return;
    }

    const cost = parseFloat(estimatedCost);
    if (isNaN(cost) || cost <= 500000) {
      alert('Please enter an amount greater than 500000.');
      return;
    }

    const newPurchase = {
      purchaseId: generatePurchaseId(productName),
      itemName: productName,
      isBuyBack: isBuyBack,
      estimatedCost: cost, // Fixed: Using the numerical 'cost' here
      description: description,
      approvingAuthority: approvingAuthority,
      requestedBy: "System Admin", // Fixed: Added this field to resolve the server-side error
      status: 'In Progress',
      currentStep: 1,
      totalSteps: 11,
      workflowStage: 'Minutes of Technical Committee Meeting',
    };

    onNewPurchase(newPurchase);
    setProductName('');
    setIsBuyBack(false);
    setEstimatedCost('');
    setDescription('');
    setApprovingAuthority('Vice Chancellor');
  };

  const styles = {
    formContainer: {
      padding: '3rem 4rem',
      backgroundColor: '#162E4D',
      borderRadius: '1.2rem',
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
      color: 'white',
      maxWidth: '700px', // Increased max width
      margin: '40px auto',
      position: 'relative',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    goBackButton: {
      position: 'absolute',
      top: '20px',
      left: '20px',
      padding: '10px 20px', // Increased padding
      fontSize: '1rem', // Increased font size
      backgroundColor: '#2c4a75',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      transition: 'background-color 0.3s ease',
    },
    formHeader: {
      textAlign: 'center',
      fontSize: '2.5rem', // Increased font size
      fontWeight: '600',
      marginBottom: '2rem',
      marginTop: '1rem',
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem', // Increased gap
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column',
    },
    label: {
      marginBottom: '0.75rem', // Increased margin
      fontSize: '1.1rem', // Increased font size
      fontWeight: '500',
    },
    input: {
      padding: '14px', // Increased padding
      borderRadius: '8px',
      border: '1px solid #415A77',
      backgroundColor: '#0D1B2A',
      color: 'white',
      fontSize: '1.1rem', // Increased font size
    },
    checkbox: {
      marginRight: '12px', // Increased margin
      transform: 'scale(1.4)', // Increased scale
    },
    textarea: {
      padding: '14px', // Increased padding
      borderRadius: '8px',
      border: '1px solid #415A77',
      backgroundColor: '#0D1B2A',
      color: 'white',
      fontSize: '1.1rem', // Increased font size
      minHeight: '120px', // Increased minimum height
      resize: 'vertical',
    },
    helperText: {
      fontSize: '0.9rem', // Increased font size
      color: '#a1c2ff',
      marginTop: '5px',
      marginLeft: '5px',
    },
    submitButton: {
      padding: '18px 30px', // Increased padding
      fontSize: '1.3rem', // Increased font size
      fontWeight: '600',
      backgroundColor: '#28A745',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      marginTop: '1.5rem', // Increased margin
      transition: 'background-color 0.3s ease, transform 0.2s ease',
    },
  };

  return (
    <div style={styles.formContainer}>
      <button onClick={onBack} style={styles.goBackButton}>
        &larr; Back to Above 5 Lakhs Options
      </button>
      <h2 style={styles.formHeader}>Add New Above 5 Lakhs Purchase</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.inputGroup}>
          <label htmlFor="productName" style={styles.label}>Product Name:</label>
          <input
            id="productName"
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            style={styles.input}
            required
          />
        </div>
        <div style={styles.inputGroup}>
          <label htmlFor="isBuyBack" style={styles.label}>
            <input
              id="isBuyBack"
              type="checkbox"
              checked={isBuyBack}
              onChange={(e) => setIsBuyBack(e.target.checked)}
              style={styles.checkbox}
            />
            Is this under buy back scheme?
          </label>
        </div>
        <div style={styles.inputGroup}>
          <label htmlFor="estimatedCost" style={styles.label}>Estimated Cost:</label>
          <input
            id="estimatedCost"
            type="text"
            value={estimatedCost}
            onChange={(e) => setEstimatedCost(e.target.value)}
            style={styles.input}
            required
          />
          <p style={styles.helperText}>(Please enter an estimated cost above 5 lakhs)</p>
        </div>
        <div style={styles.inputGroup}>
          <label htmlFor="description" style={styles.label}>Description:</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={styles.textarea}
          />
        </div>
        <div style={styles.inputGroup}>
          <label htmlFor="approvingAuthority" style={styles.label}>Approving Authority:</label>
          <select
            id="approvingAuthority"
            value={approvingAuthority}
            onChange={(e) => setApprovingAuthority(e.target.value)}
            style={styles.input}
          >
            <option value="Vice Chancellor">Vice Chancellor</option>
            <option value="Convener Committee">Convener Committee</option>
          </select>
        </div>
        <button type="submit" style={styles.submitButton}>
          Start Purchase Workflow
        </button>
      </form>
    </div>
  );
}

export default NewPurchaseForm;