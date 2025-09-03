import React, { useState, useEffect } from 'react';

const commonStyles = {
    container: { backgroundColor: '#0D1B2A', color: '#E0E1DD', minHeight: '100vh', padding: '2rem' },
    header: { color: '#3A8DFF', textAlign: 'center', marginBottom: '2rem' },
    formSection: { backgroundColor: '#162E4D', padding: '2rem', borderRadius: '1.2rem', marginBottom: '2rem' },
    formGroup: { marginBottom: '1.5rem' },
    label: { display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' },
    input: { width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77', backgroundColor: '#0D1B2A', color: '#E0E1DD' },
    readOnlyInput: { width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77', backgroundColor: '#2A405A', color: '#E0E1DD', cursor: 'not-allowed' },
    textarea: { width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77', backgroundColor: '#0D1B2A', color: '#E0E1DD', minHeight: '100px' },
    select: { width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77', backgroundColor: '#0D1B2A', color: '#E0E1DD' },
    buttonContainer: { display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' },
    button: { padding: '0.75rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontWeight: 'bold' },
    primaryButton: { backgroundColor: '#3A8DFF', color: '#FFFFFF' },
    secondaryButton: { backgroundColor: '#415A77', color: '#E0E1DD' },
    successButton: { backgroundColor: '#28a745', color: '#FFFFFF' },
    buttonDisabled: { backgroundColor: '#415A77', color: '#9E9E9E', cursor: 'not-allowed' },
};

function AfStep14({ purchaseId, onPreviousStep, onPurchaseCompleted }) {
    const [formData, setFormData] = useState({
        vendorName: '',
        totalAmount: 0,
        auditorName: '',
        auditDate: new Date().toISOString().split('T')[0],
        auditRemarks: '',
        status: 'Pending',
        isCompleted: false,
    });
    const [isLoading, setIsLoading] = useState(false);
    
    useEffect(() => {
        if (!purchaseId) return;

        const loadData = async () => {
            setIsLoading(true);
            try {
                // Fetch data for current step (14) and prerequisite step (10) for summary
                const [step14Res, sanctionRes] = await Promise.all([
                    fetch(`http://localhost:5000/api/afstep14/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afsanction/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                ]);

                // Populate the form with fetched data
                setFormData(prevData => ({
                    ...prevData,
                    ...step14Res,
                    vendorName: sanctionRes.vendorName || prevData.vendorName,
                    totalAmount: sanctionRes.totalSanctionedAmount || prevData.totalAmount,
                    // Ensure date is in YYYY-MM-DD format for the input
                    auditDate: step14Res.auditDate ? step14Res.auditDate.split('T')[0] : new Date().toISOString().split('T')[0],
                    isCompleted: step14Res.isCompleted || false,
                }));

            } catch (e) {
                console.error("Error loading Step 14 data:", e);
                alert("A network error occurred while loading data.");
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

    const handleSave = async (isFinal = false) => {
        setIsLoading(true);
        try {
            const payload = { ...formData, isCompleted: isFinal };
            const res = await fetch(`http://localhost:5000/api/afstep14/${purchaseId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Failed to save.");
            
            const savedData = await res.json();
            setFormData(savedData);
            alert(isFinal ? "Purchase Workflow Completed!" : "Draft saved!");

            if (isFinal) {
                // First, update the overall purchase status to 'COMPLETED'
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/status`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'COMPLETED' }),
                });

                // Then, call the function that navigates to the completed list
                if (onPurchaseCompleted) {
                    onPurchaseCompleted(purchaseId);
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
            <h1 style={commonStyles.header}>Post Audit (Step 14 - Final Step)</h1>
            <div style={commonStyles.formSection}>
                {isLoading ? <p>Loading...</p> : (
                    <>
                        <h2 style={{...commonStyles.header, fontSize: '1.2rem'}}>Purchase Summary</h2>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Vendor Name (from Step 10)</label>
                            <input type="text" value={formData.vendorName || 'N/A'} readOnly style={commonStyles.readOnlyInput} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Final Sanctioned Amount (from Step 10)</label>
                            <input type="text" value={`₹ ${new Intl.NumberFormat('en-IN').format(formData.totalAmount || 0)}`} readOnly style={commonStyles.readOnlyInput} />
                        </div>

                        <hr style={{borderColor: '#415A77', margin: '2rem 0'}}/>

                        <h2 style={{...commonStyles.header, fontSize: '1.2rem'}}>Post Audit Details</h2>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Auditor's Name</label>
                            <input type="text" name="auditorName" value={formData.auditorName} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Audit Date</label>
                            <input type="date" name="auditDate" value={formData.auditDate} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Status</label>
                            <select name="status" value={formData.status} onChange={handleChange} style={commonStyles.select}>
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="Query Raised">Query Raised</option>
                            </select>
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Audit Remarks</label>
                            <textarea name="auditRemarks" value={formData.auditRemarks} onChange={handleChange} style={commonStyles.textarea} />
                        </div>
                    </>
                )}
            </div>
            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button onClick={() => handleSave(false)} disabled={isLoading || formData.isCompleted} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Save Draft</button>
                <button onClick={() => handleSave(true)} disabled={isLoading || formData.isCompleted} style={{ ...commonStyles.button, ...commonStyles.successButton, ...(formData.isCompleted && commonStyles.buttonDisabled) }}>
                    {formData.isCompleted ? 'Purchase Completed' : 'Complete Purchase'}
                </button>
            </div>
        </div>
    );
}

export default AfStep14;