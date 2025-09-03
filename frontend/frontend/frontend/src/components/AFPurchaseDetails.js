import React, { useState, useEffect } from 'react';
import AfMinutesMeeting from './AfMinutesMeeting';
import AfConvenerApproval from './AfConvenerApproval';
import AfEnquiryForm from './AfEnquiryForm';
import AfComparativeStatementForm from './AfComparativeStatementForm';
import AfMeetingIntimationForm from './AfMeetingIntimationForm';
import AfMinutesGeneral from './AfMinutesGeneral';
import AfAuditRemark from './AfAuditRemark';
import AfSupplyOrder from './AfSupplyOrder';
import AfClaimBill from './AfClaimBill';
import AfSanction from './AfSanction';
import AfStackentry from './AfStackentry';
import AfAbstract from './AfAbstract';
import AfClaimbill_Step13 from './AfClaimbill_Step13';
import AfStep14 from './AfStep14';


const steps = [
    'Minutes of Technical Committee Meeting', // Step 1
    'Convener Committee Approval',            // Step 2
    'Enquiry',                                // Step 3
    'Comparative Statement',                  // Step 4
    'Meeting Intimation',                     // Step 5
    'Minutes (Purchase Committee)',           // Step 6
    'Audit Remark',                           // Step 7
    'Claim Bill',                             // Step 8
    'Supply Order',                           // Step 9
    'Sanction',                               // Step 10 
    'Stock Entry',                            // Step 11
    'Abstract',                               // Step 12
    'Claim Bill',                             // Step 13
    'Post Audit'                              // Step 14 (Final Step)
];

function PurchaseDetails({ purchase, onBackToDashboard, onStepChange, onPurchaseCompleted }) {
    const [currentStep, setCurrentStep] = useState(purchase?.currentStep || 1);

    useEffect(() => {
        setCurrentStep(purchase?.currentStep || 1);
    }, [purchase?.currentStep]);

    const handleNextStep = () => {
        if (currentStep < steps.length) {
            const newStep = currentStep + 1;
            setCurrentStep(newStep);
            if (onStepChange) onStepChange(newStep, purchase.purchaseId);
        }
    };

    const handlePreviousStep = () => {
        if (currentStep > 1) {
            const newStep = currentStep - 1;
            setCurrentStep(newStep);
            if (onStepChange) onStepChange(newStep, purchase.purchaseId);
        }
    };

    // --- NEWLY ADDED FUNCTION ---
    // This function handles clicks on the step navigator circles
    const handleStepClick = (stepNumber) => {
        // Allow navigation only to completed steps or the current active step
        if (stepNumber <= currentStep) {
            setCurrentStep(stepNumber);
            // Also update the backend so the progress is saved if the user refreshes
            if (onStepChange) {
                onStepChange(stepNumber, purchase.purchaseId);
            }
        }
    };

    if (!purchase) {
        return (
            <div style={styles.detailsContainer}>
                <p style={styles.loadingText}>Loading purchase details...</p>
            </div>
        );
    }

    return (
        <div style={styles.detailsContainer}>
            <button onClick={onBackToDashboard} style={styles.backButton}>
                &larr; Back to Dashboard
            </button>
            <h2 style={styles.header}>Purchase Details: {purchase.itemName}</h2>

            <div style={styles.purchaseInfo}>
                <p><strong>Purchase ID:</strong> {purchase.purchaseId}</p>
                <p><strong>Status:</strong> {purchase.status}</p>
                <p><strong>Estimated Cost:</strong> ₹{purchase.estimatedCost.toLocaleString('en-IN')}</p>
                <p><strong>Requested By:</strong> {purchase.requestedBy}</p>
            </div>

            <div style={styles.workflowContainer}>
                {steps.map((stepName, index) => {
                    const stepNumber = index + 1;
                    const isActive = stepNumber === currentStep;
                    const isCompleted = stepNumber < currentStep;

                    return (
                        <div
                            key={index}
                            // --- UPDATED LOGIC for style and onClick ---
                            style={{
                                ...styles.stepCircle,
                                backgroundColor: isCompleted ? '#00C853' : (isActive ? '#3A8DFF' : '#415A77'),
                                cursor: (stepNumber <= currentStep) ? 'pointer' : 'default', // Make past/current steps clickable
                                opacity: (stepNumber <= currentStep) ? 1 : 0.5, // Dim future steps
                            }}
                            title={stepName}
                            onClick={() => handleStepClick(stepNumber)}
                        >
                            {stepNumber}
                        </div>
                    );
                })}
            </div>

            <h3 style={styles.currentStepText}>
                Current Step ({currentStep}): {steps[currentStep - 1] || 'Unknown Step'}
            </h3>

            {/* No changes needed for the components below */}
            
            {currentStep === 1 && <AfMinutesMeeting purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 2 && <AfConvenerApproval purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 3 && <AfEnquiryForm purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 4 && <AfComparativeStatementForm purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 5 && <AfMeetingIntimationForm purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 6 && <AfMinutesGeneral purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 7 && <AfAuditRemark purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 8 && <AfClaimBill purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 9 && <AfSupplyOrder purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 10 && <AfSanction purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 11 && <AfStackentry purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 12 && <AfAbstract purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 13 && <AfClaimbill_Step13 purchaseId={purchase.purchaseId} onNextStep={handleNextStep} onPreviousStep={handlePreviousStep} />}
            {currentStep === 14 && <AfStep14 purchaseId={purchase.purchaseId} onPreviousStep={handlePreviousStep} onPurchaseCompleted={onPurchaseCompleted} />}
        </div>
    );
}

const styles = {
    detailsContainer: {
        padding: '2rem',
        backgroundColor: '#162E4D',
        borderRadius: '1.2rem',
        color: 'white',
        maxWidth: '900px',
        margin: '40px auto',
        position: 'relative',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
    },
    loadingText: {
        textAlign: 'center',
        fontSize: '1.5rem',
    },
    backButton: {
        position: 'absolute',
        top: '20px',
        left: '20px',
        padding: '8px 16px',
        fontSize: '0.9rem',
        backgroundColor: '#2c4a75',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease',
    },
    header: {
        textAlign: 'center',
        fontSize: '2rem',
        fontWeight: '600',
        marginBottom: '1rem',
    },
    purchaseInfo: {
        textAlign: 'center',
        marginBottom: '2rem',
        lineHeight: '1.5rem',
    },
    workflowContainer: {
        display: 'flex',
        justifyContent: 'center',
        gap: '10px',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
    },
    stepCircle: {
        width: '30px',
        height: '30px',
        borderRadius: '50%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: '0.9rem',
        fontWeight: 'bold',
        color: 'white',
        transition: 'all 0.3s ease',
    },
    currentStepText: {
        textAlign: 'center',
        fontSize: '1.2rem',
        fontWeight: 'normal',
        marginBottom: '2rem',
    },
    generatorCard: {
        backgroundColor: '#0D1B2A',
        borderRadius: '1.2rem',
        padding: '2rem',
        marginTop: '2rem',
    },
    generatorHeader: {
        textAlign: 'center',
        fontSize: '1.5rem',
        fontWeight: '600',
        marginBottom: '1.5rem',
    },
};

export default PurchaseDetails;