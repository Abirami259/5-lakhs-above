import React, { useState, useEffect } from 'react';

const commonStyles = {
    container: { backgroundColor: '#0D1B2A', color: '#E0E1DD', minHeight: '100vh', padding: '2rem' },
    header: { color: '#3A8DFF', textAlign: 'center', marginBottom: '2rem' },
    formSection: { backgroundColor: '#162E4D', padding: '2rem', borderRadius: '1.2rem', marginBottom: '2rem' },
    formGroup: { marginBottom: '1.5rem' },
    label: { display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' },
    input: { width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77', backgroundColor: '#0D1B2A', color: '#E0E1DD' },
    readOnlyInput: { width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77', backgroundColor: '#2A405A', color: '#E0E1DD', cursor: 'not-allowed' },
    buttonContainer: { display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' },
    button: { padding: '0.75rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontWeight: 'bold' },
    primaryButton: { backgroundColor: '#3A8DFF', color: '#FFFFFF' },
    secondaryButton: { backgroundColor: '#415A77', color: '#E0E1DD' },
    successButton: { backgroundColor: '#28a745', color: '#FFFFFF' },
    buttonDisabled: { backgroundColor: '#415A77', color: '#9E9E9E', cursor: 'not-allowed' },
};

function AfClaimbill_Step13({ purchaseId, onNextStep, onPreviousStep }) {
    const [formData, setFormData] = useState({
        purchaseId: purchaseId || '',
        billNo: '',
        billDate: '',
        subject: '',
        vendorName: '',
        totalAmount: 0,
        isCompleted: false,
    });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!purchaseId) return;

        const loadData = async () => {
            setIsLoading(true);
            try {
                // Fetch data for the current step (13) and prerequisite step (10)
                const [claimBillRes, sanctionRes] = await Promise.all([
                    fetch(`http://localhost:5000/api/afclaimbill_step13/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afsanction/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                ]);

                // Populate form with fetched data
                setFormData({
                    purchaseId,
                    subject: sanctionRes.subject || '',
                    vendorName: sanctionRes.vendorName || '',
                    totalAmount: sanctionRes.totalSanctionedAmount || 0,
                    billNo: claimBillRes.billNo || '',
                    billDate: claimBillRes.billDate || new Date().toISOString().split('T')[0],
                    isCompleted: claimBillRes.isCompleted || false,
                });

            } catch (e) {
                console.error("Error loading Step 13 data:", e);
                alert("A network error occurred while loading data for Claim Bill.");
            } finally {
                setIsLoading(false);
            }
        };
        
        loadData();
    }, [purchaseId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async (isCompleting = false) => {
        setIsLoading(true);
        try {
            if (isCompleting && (!formData.billNo || !formData.billDate)) {
                throw new Error("Bill Number and Bill Date must be filled before completing.");
            }

            const payload = { ...formData, isCompleted: isCompleting };
            const res = await fetch(`http://localhost:5000/api/afclaimbill_step13/${purchaseId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Failed to save Step 13 data.");
            
            const savedData = await res.json();
            setFormData(savedData);
            alert(isCompleting ? "Step 13 Completed!" : "Draft saved!");

            if (isCompleting) {
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ currentStep: 13 }),
                });

                if (onNextStep) {
                    onNextStep();
                }
            }
        } catch (e) {
            alert(e.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Claim Bill (Step 13)</h1>
            <div style={commonStyles.formSection}>
                {isLoading ? <p>Loading...</p> : (
                    <>
                        <h2 style={{...commonStyles.header, fontSize: '1.2rem'}}>Auto-Filled Purchase Details</h2>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Subject (from Step 10)</label>
                            <input type="text" value={formData.subject} readOnly style={commonStyles.readOnlyInput} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Vendor Name (from Step 10)</label>
                            <input type="text" value={formData.vendorName} readOnly style={commonStyles.readOnlyInput} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Final Amount (from Step 10)</label>
                            <input type="text" value={`₹ ${formData.totalAmount.toLocaleString('en-IN')}`} readOnly style={commonStyles.readOnlyInput} />
                        </div>

                        <hr style={{borderColor: '#415A77', margin: '2rem 0'}}/>

                        <h2 style={{...commonStyles.header, fontSize: '1.2rem'}}>Enter Final Bill Details</h2>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Final Bill No.</label>
                            <input 
                                type="text" 
                                name="billNo" 
                                value={formData.billNo} 
                                onChange={handleChange} 
                                style={commonStyles.input}
                                placeholder="Enter the final bill number"
                            />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Final Bill Date</label>
                            <input 
                                type="date" 
                                name="billDate" 
                                value={formData.billDate} 
                                onChange={handleChange} 
                                style={commonStyles.input} 
                            />
                        </div>
                    </>
                )}
            </div>
            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button onClick={() => handleSave(false)} disabled={isLoading || formData.isCompleted} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Save Draft</button>
                <button onClick={() => handleSave(true)} disabled={isLoading || formData.isCompleted} style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(formData.isCompleted && commonStyles.buttonDisabled) }}>
                    {formData.isCompleted ? 'Step 13 Completed' : 'Complete Step & Proceed'}
                </button>
                 <button onClick={onNextStep} disabled={!formData.isCompleted} style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(!formData.isCompleted ? commonStyles.buttonDisabled : {}) }}>
                    Proceed to Next Step
                </button>
            </div>
        </div>
    );
}

export default AfClaimbill_Step13;