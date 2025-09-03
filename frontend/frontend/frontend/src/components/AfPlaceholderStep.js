// File: AfPlaceholderStep.js

import React from 'react';

// This is a generic placeholder component for your new steps.
function AfPlaceholderStep({ purchaseId, stepName, onNextStep, onPreviousStep }) {
    
    const styles = {
        container: {
            padding: '2rem',
            textAlign: 'center',
            color: '#E0E1DD'
        },
        infoText: {
            fontSize: '1.1rem',
            marginBottom: '2rem',
        },
        buttonContainer: {
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '2rem',
        },
        button: {
            padding: '10px 20px',
            fontSize: '1rem',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            backgroundColor: '#3A8DFF',
            color: 'white',
        }
    };

    return (
        <div style={styles.container}>
            <p style={styles.infoText}>
                This is the placeholder for the "{stepName}" step.
                <br />
                The real component for this step has not been built yet.
                <br />
                Purchase ID: {purchaseId}
            </p>
            
            <div style={styles.buttonContainer}>
                <button style={styles.button} onClick={onPreviousStep}>
                    Previous Step
                </button>
                <button style={styles.button} onClick={onNextStep}>
                    Next Step
                </button>
            </div>
        </div>
    );
}

export default AfPlaceholderStep;