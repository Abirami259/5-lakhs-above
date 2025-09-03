import React, { useState, useEffect, useRef } from 'react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import logoSrc from './anna_university_logo.png';

const commonStyles = {
    container: { backgroundColor: '#0D1B2A', color: '#E0E1DD', minHeight: '100vh', padding: '2rem', fontFamily: 'sans-serif' },
    header: { color: '#3A8DFF', textAlign: 'center', marginBottom: '2rem' },
    formSection: { backgroundColor: '#162E4D', padding: '2rem', borderRadius: '1.2rem', boxShadow: '0 5px 15px rgba(0,0,0,0.4)', marginBottom: '2rem' },
    formGroup: { marginBottom: '1.5rem' },
    label: { display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', color: '#E0E1DD' },
    input: { width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77', backgroundColor: '#0D1B2A', color: '#E0E1DD', fontSize: '1rem' },
    textarea: { width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77', backgroundColor: '#0D1B2A', color: '#E0E1DD', minHeight: '60px', resize: 'vertical' },
    readOnlyInput: { backgroundColor: '#2A405A', cursor: 'not-allowed', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77' },
    buttonContainer: { display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' },
    button: { padding: '0.75rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontWeight: 'bold', transition: 'background-color 0.3s ease, transform 0.1s ease' },
    buttonDisabled: { backgroundColor: '#415A77', color: '#9E9E9E', cursor: 'not-allowed' },
    primaryButton: { backgroundColor: '#3A8DFF', color: '#FFFFFF' },
    secondaryButton: { backgroundColor: '#415A77', color: '#E0E1DD' },
    successButton: { backgroundColor: '#28a745', color: '#FFFFFF' },
    previewSection: { backgroundColor: '#FFFFFF', color: '#000000', padding: '20px', borderRadius: '1.2rem', marginTop: '2rem', minHeight: '800px' },
};

const getDefaultFormState = (purchaseId) => ({
    purchaseId: purchaseId || "",
    mhNo: "M.H.No. 9.54 – Department of Computer Science and Engineering consortium – (CAP001) – Purchase of Equipment / ICT Tools & Accessories (147) Batteries (UPS/Inverter)/ Stabilizer",
    procsNo: "",
    procsDate: new Date().toISOString().split('T')[0],
    subject: "",
    sanctionedAmount: 0,
    sanctionedAmountInWords: "",
    stockRegisterPageNo: "30 & 31",
    stockRegisterVolNo: "V",
    isCompleted: false,
});

function AfStackentry({ purchaseId, onNextStep, onPreviousStep }) {
    const [formData, setFormData] = useState(getDefaultFormState(purchaseId));
    const [isLoading, setIsLoading] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    
    useEffect(() => {
        if (!purchaseId) return;

        const loadData = async () => {
            setIsLoading(true);
            try {
                const [stackRes, sanctionRes, minutesRes] = await Promise.all([
                    fetch(`http://localhost:5000/api/afstackentry/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afsanction/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afminutesgeneral/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                ]);
                
                setFormData({
                    purchaseId,
                    mhNo: stackRes.mhNo || sanctionRes.accountHead || getDefaultFormState().mhNo,
                    procsNo: stackRes.procsNo || sanctionRes.procsNo || '',
                    procsDate: stackRes.procsDate ? stackRes.procsDate.split('T')[0] : (sanctionRes.procsDate ? sanctionRes.procsDate.split('T')[0] : new Date().toISOString().split('T')[0]),
                    subject: stackRes.subject || sanctionRes.subject || '',
                    sanctionedAmount: stackRes.sanctionedAmount || sanctionRes.totalSanctionedAmount || minutesRes.recommendedAmount || 0,
                    sanctionedAmountInWords: stackRes.sanctionedAmountInWords || "As per sanction order",
                    stockRegisterPageNo: stackRes.stockRegisterPageNo || getDefaultFormState().stockRegisterPageNo,
                    stockRegisterVolNo: stackRes.stockRegisterVolNo || getDefaultFormState().stockRegisterVolNo,
                    isCompleted: stackRes.isCompleted || false,
                });
                setIsCompleted(stackRes.isCompleted || false);
            } catch (e) {
                console.error("Error loading data:", e);
                alert("Failed to load data for Step 11");
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [purchaseId]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(fd => ({ ...fd, [name]: value }));
    };

    // THIS FUNCTION IS NOW FULLY CORRECTED
    const handleSave = async (isCompleting = false) => {
        setIsLoading(true);
        try {
            if (!purchaseId) throw new Error("Missing purchaseId");
            
            const url = `http://localhost:5000/api/afstackentry/${purchaseId}`;
            const payload = { ...formData, isCompleted: isCompleting };

            const res = await fetch(url, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Failed to save Step 11");
            }

            const savedData = await res.json();
            setFormData(savedData);
            setIsCompleted(savedData.isCompleted);
            alert(isCompleting ? "Step 11 Completed successfully!" : "Draft saved!");

            if (isCompleting) {
                // This updates the main purchase step to 11 in the database
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ currentStep: 11 }),
                });
                
                // This tells the parent component to navigate the UI to the next step (12)
                if (onNextStep) {
                    onNextStep();
                }
            }
        } catch (e) {
            console.error("Error saving data:", e);
            alert(e.message);
        } finally {
            setIsLoading(false);
        }
    };

    // PDF Generation and other helper functions can remain here if needed...
    
    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Stock Entry and Passorder (Step 11)</h1>
            
            <div style={commonStyles.formSection}>
                {isLoading ? <p>Loading...</p> : (
                    <>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Purchase ID</label>
                            <input type="text" value={formData.purchaseId} readOnly style={{...commonStyles.input, ...commonStyles.readOnlyInput}} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>M.H. No.</label>
                            <textarea name="mhNo" value={formData.mhNo} onChange={handleInputChange} style={{...commonStyles.input, minHeight: '80px'}} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Sanction Procs. No.</label>
                            <input type="text" name="procsNo" value={formData.procsNo} onChange={handleInputChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Dated</label>
                            <input type="date" name="procsDate" value={formData.procsDate} onChange={handleInputChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Subject</label>
                            <input type="text" name="subject" value={formData.subject} readOnly style={{...commonStyles.input, ...commonStyles.readOnlyInput}} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Sanctioned Amount (Rs.)</label>
                            <input type="number" name="sanctionedAmount" value={formData.sanctionedAmount} readOnly style={{...commonStyles.input, ...commonStyles.readOnlyInput}} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Stock Register Page No.</label>
                            <input type="text" name="stockRegisterPageNo" value={formData.stockRegisterPageNo} onChange={handleInputChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Stock Register Vol. No.</label>
                            <input type="text" name="stockRegisterVolNo" value={formData.stockRegisterVolNo} onChange={handleInputChange} style={commonStyles.input} />
                        </div>
                    </>
                )}
            </div>

            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button onClick={() => handleSave(false)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Save Draft</button>
                <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(isCompleted && commonStyles.buttonDisabled) }}>
                    {isCompleted ? 'Step 11 Completed' : 'Complete Step & Proceed'}
                </button>
                <button onClick={onNextStep} disabled={!isCompleted} style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(!isCompleted ? commonStyles.buttonDisabled : {}) }}>
                    Proceed to Next Step
                </button>
                {/* Add Generate PDF button if needed */}
            </div>
        </div>
    );
}

export default AfStackentry;