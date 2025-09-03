import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import logo from './anna_university_logo.png'; // Make sure the logo is in the same folder or update the path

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
    buttonContainer: { display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' },
    button: { padding: '0.75rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontWeight: 'bold' },
    primaryButton: { backgroundColor: '#3A8DFF', color: '#FFFFFF' },
    secondaryButton: { backgroundColor: '#415A77', color: '#E0E1DD' },
    successButton: { backgroundColor: '#28a745', color: '#FFFFFF' },
    buttonDisabled: { backgroundColor: '#415A77', color: '#9E9E9E', cursor: 'not-allowed' },
    previewSection: { backgroundColor: '#FFFFFF', color: '#000000', padding: '2rem', borderRadius: '1.2rem', marginTop: '2rem', minHeight: '800px' },
    previewContent: { fontFamily: 'Times New Roman, serif', padding: '20mm', fontSize: '12pt', lineHeight: '1.6' }
};

const getDisplayDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date)) return '';
    return date.toLocaleDateString('en-GB'); // Format: DD/MM/YYYY
};

function AfStep14({ purchaseId, onPreviousStep, onPurchaseCompleted, isReadOnly }) {
    const [formData, setFormData] = useState({
        purchaseId: purchaseId || '',
        subject: '',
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
                const [step14Res, sanctionRes] = await Promise.all([
                    fetch(`http://localhost:5000/api/afstep14/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afsanction/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                ]);

                setFormData(prevData => ({
                    ...prevData,
                    ...step14Res,
                    subject: sanctionRes.subject || prevData.subject,
                    vendorName: sanctionRes.vendorName || prevData.vendorName,
                    totalAmount: sanctionRes.totalSanctionedAmount || prevData.totalAmount,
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
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/status`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'COMPLETED' }),
                });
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
    
    const generatePdf = (fileName) => {
        const input = document.getElementById('pdf-preview-content');
        html2canvas(input, { scale: 2, useCORS: true }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(fileName);
        });
    };

    const generateHtmlPreviewContent = () => {
        return (
            <div style={commonStyles.previewContent} id="pdf-preview-content">
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    <img src={logo} alt="Logo" style={{ height: '80px' }} />
                    <h3 style={{ margin: '0.5rem 0', fontSize: '14pt' }}>DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING</h3>
                    <h4 style={{ margin: '0.5rem 0', fontSize: '12pt' }}>ANNA UNIVERSITY, CHENNAI – 600 025.</h4>
                </div>
                <hr />

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
                    <p><strong>Lr.No.</strong> DCSE/PostAudit/{new Date().getFullYear()}</p>
                    <p><strong>Dated:</strong> {getDisplayDate(formData.auditDate)}</p>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <p>To</p>
                    <p>The Assistant Director,</p>
                    <p>Internal Audit I,</p>
                    <p>Anna University, Chennai - 25.</p>
                </div>

                <p style={{ marginTop: '2rem' }}>Sir,</p>
                <p style={{ marginTop: '1rem' }}><b>Sub:</b> DCSE - Post Audit for Purchase of {formData.subject} - Report Submitted - Reg.</p>
                
                <p style={{ marginTop: '1.5rem', textIndent: '40px' }}>
                    This is to certify that the post-audit for the purchase of **{formData.subject}** from M/s. **{formData.vendorName}** for a total sanctioned amount of **₹{new Intl.NumberFormat('en-IN').format(formData.totalAmount || 0)}** has been completed.
                </p>

                <p style={{ marginTop: '1rem', textIndent: '40px' }}>
                    The audit was conducted by **{formData.auditorName}** on **{getDisplayDate(formData.auditDate)}**.
                </p>

                <div style={{ marginTop: '1.5rem', border: '1px solid #eee', padding: '1rem' }}>
                    <p style={{ margin: 0 }}><strong>Final Audit Status:</strong> {formData.status}</p>
                    <p style={{ margin: '0.5rem 0 0 0' }}><strong>Remarks:</strong> {formData.auditRemarks || 'No remarks.'}</p>
                </div>

                <div style={{ textAlign: 'right', marginTop: '5rem' }}>
                    <p style={{ fontWeight: 'bold', margin: 0 }}>_________________________</p>
                    <p style={{ fontWeight: 'bold', margin: '0.5rem 0' }}>Signature (HOD)</p>
                </div>
            </div>
        );
    };

    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Post Audit (Step 14 - Final Step)</h1>
            <div style={commonStyles.formSection}>
                {isLoading ? <p>Loading...</p> : (
                    <>
                        <h2 style={{...commonStyles.header, fontSize: '1.2rem'}}>Purchase Summary</h2>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Subject (from Step 10)</label>
                            <input type="text" value={formData.subject || 'N/A'} readOnly style={commonStyles.readOnlyInput} />
                        </div>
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
                            <input type="text" name="auditorName" value={formData.auditorName} onChange={handleChange} style={commonStyles.input} disabled={isReadOnly} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Audit Date</label>
                            <input type="date" name="auditDate" value={formData.auditDate} onChange={handleChange} style={commonStyles.input} disabled={isReadOnly} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Status</label>
                            <select name="status" value={formData.status} onChange={handleChange} style={commonStyles.select} disabled={isReadOnly}>
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="Query Raised">Query Raised</option>
                            </select>
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Audit Remarks</label>
                            <textarea name="auditRemarks" value={formData.auditRemarks} onChange={handleChange} style={commonStyles.textarea} disabled={isReadOnly} />
                        </div>
                    </>
                )}
            </div>
            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button onClick={() => generatePdf(`${purchaseId}-post-audit.pdf`)} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Generate & Download PDF</button>
                
                {!isReadOnly && (
                    <>
                        <button onClick={() => handleSave(false)} disabled={isLoading || formData.isCompleted} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Save Draft</button>
                        <button onClick={() => handleSave(true)} disabled={isLoading || formData.isCompleted} style={{ ...commonStyles.button, ...commonStyles.successButton, ...(formData.isCompleted && commonStyles.buttonDisabled) }}>
                            {formData.isCompleted ? 'Purchase Completed' : 'Complete Purchase'}
                        </button>
                    </>
                )}
            </div>

            <div style={commonStyles.previewSection}>
                {generateHtmlPreviewContent()}
            </div>
        </div>
    );
}

export default AfStep14;