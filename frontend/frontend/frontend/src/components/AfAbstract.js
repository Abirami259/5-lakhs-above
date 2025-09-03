import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import logo from './anna_university_logo.png';

const commonStyles = {
    container: { backgroundColor: '#0D1B2A', color: '#E0E1DD', minHeight: '100vh', padding: '2rem' },
    header: { color: '#3A8DFF', textAlign: 'center', marginBottom: '2rem' },
    formSection: { backgroundColor: '#162E4D', padding: '2rem', borderRadius: '1.2rem', marginBottom: '2rem' },
    formGroup: { marginBottom: '1.5rem' },
    label: { display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' },
    input: { width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77', backgroundColor: '#0D1B2A', color: '#E0E1DD' },
    readOnlyInput: { width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77', backgroundColor: '#2A405A', color: '#E0E1DD', cursor: 'not-allowed' },
    textarea: { width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77', backgroundColor: '#0D1B2A', color: '#E0E1DD', minHeight: '150px' },
    buttonContainer: { display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' },
    button: { padding: '0.75rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontWeight: 'bold' },
    primaryButton: { backgroundColor: '#3A8DFF', color: '#FFFFFF' },
    secondaryButton: { backgroundColor: '#415A77', color: '#E0E1DD' },
    successButton: { backgroundColor: '#28a745', color: '#FFFFFF' },
    buttonDisabled: { backgroundColor: '#415A77', color: '#9E9E9E', cursor: 'not-allowed' },
    previewSection: {
        backgroundColor: '#FFFFFF',
        color: '#000000',
        padding: '2rem',
        borderRadius: '1.2rem',
        marginTop: '2rem',
        minHeight: '800px',
        border: '1px solid #ccc',
    },
    previewContent: {
        fontFamily: 'Times New Roman, serif',
        lineHeight: '1.6',
        padding: '20mm',
        fontSize: '12pt',
    },
    previewTable: {
        width: '100%',
        borderCollapse: 'collapse',
        marginTop: '1.5rem',
        marginBottom: '1.5rem',
        border: '1px solid #000',
    },
    previewTableTh: {
        border: '1px solid #000',
        padding: '10px',
        textAlign: 'center',
        fontWeight: 'bold',
    },
    previewTableTd: {
        border: '1px solid #000',
        padding: '10px',
        textAlign: 'center',
    },
};

const getDisplayDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date)) return '';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
};

const numToWords = (num) => {
    const a = ['', 'one ', 'two ', 'three ', 'four ', 'five ', 'six ', 'seven ', 'eight ', 'nine ', 'ten ', 'eleven ', 'twelve ', 'thirteen ', 'fourteen ', 'fifteen ', 'sixteen ', 'seventeen ', 'eighteen ', 'nineteen '];
    const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    if ((num = num.toString()).length > 9) return 'overflow';
    const n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return ''; let str = '';
    str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'crore ' : '';
    str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'lakh ' : '';
    str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'thousand ' : '';
    str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'hundred ' : '';
    str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
    return str.trim().charAt(0).toUpperCase() + str.trim().slice(1);
};


function AfAbstract({ purchaseId, onNextStep, onPreviousStep }) {
    const [formData, setFormData] = useState({
        purchaseId: purchaseId || '',
        subject: '',
        vendorName: '',
        totalSanctionedAmount: 0,
        invoiceNo: '',
        invoiceDate: '',
        procsNo: '',
        procsDate: '',
        abstractContent: '',
        isCompleted: false,
    });
    const [isLoading, setIsLoading] = useState(false);
    // THIS STATE VARIABLE WAS MISSING
    const [isCompleted, setIsCompleted] = useState(false);

    useEffect(() => {
        if (!purchaseId) return;

        const loadData = async () => {
            setIsLoading(true);
            try {
                const [abstractRes, sanctionRes, stackEntryRes] = await Promise.all([
                    fetch(`http://localhost:5000/api/afabstract/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afsanction/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afstackentry/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                ]);

                const subject = sanctionRes.subject || '';
                const vendorName = sanctionRes.vendorName || '';
                const totalAmount = sanctionRes.totalSanctionedAmount || 0;
                const invoiceNo = stackEntryRes.invoiceNo || '';
                const procsNo = sanctionRes.procsNo || '';
                const procsDate = sanctionRes.procsDate || '';
                const invoiceDate = stackEntryRes.invoiceDate || '';

                const autoGeneratedAbstract = `Payment processed for the purchase of ${subject} from M/s ${vendorName} for a total of Rs. ${totalAmount.toLocaleString('en-IN')}/- against Invoice No: ${invoiceNo} dated ${getDisplayDate(invoiceDate)}.`;

                setFormData({
                    purchaseId,
                    subject,
                    vendorName,
                    totalSanctionedAmount: totalAmount,
                    invoiceNo,
                    procsNo,
                    procsDate,
                    invoiceDate,
                    abstractContent: abstractRes.abstractContent || autoGeneratedAbstract,
                    isCompleted: abstractRes.isCompleted || false,
                });
                
                // UPDATE THE STATE VARIABLE
                setIsCompleted(abstractRes.isCompleted || false);

            } catch (e) {
                console.error("Error loading Step 12 data:", e);
                alert("A network error occurred while loading data for the Abstract.");
            } finally {
                setIsLoading(false);
            }
        };
        
        loadData();
    }, [purchaseId]);
    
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
                    <img src={logo} alt="Anna University Logo" style={{ height: '80px' }} />
                    <h3 style={{ margin: '0.5rem 0', fontSize: '14pt' }}>DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING</h3>
                    <h4 style={{ margin: '0.5rem 0', fontSize: '12pt' }}>ANNA UNIVERSITY, CHENNAI – 600 025.</h4>
                    <h2 style={{ margin: '1rem 0', textDecoration: 'underline', fontSize: '16pt', fontWeight: 'bold' }}>ABSTRACT</h2>
                </div>
                
                <div style={{ marginBottom: '1.5rem', lineHeight: '1.8' }}>
                    <p style={{ margin: 0 }}>Budget Code. No. 02. Payments 05. University Department – 17. Department of computer Science and Engineering - 47- Administrative and General Expenses – 61. Purchase of Computer Consumables</p>
                    <p style={{ margin: '0.5rem 0' }}>San.Procs.No. {formData.procsNo} Dated {getDisplayDate(formData.procsDate)}</p>
                </div>
                
                <table style={commonStyles.previewTable}>
                    <thead>
                        <tr>
                            <th style={commonStyles.previewTableTh}>Sl. No.</th>
                            <th style={{...commonStyles.previewTableTh, width: '40%'}}>Company Name</th>
                            <th style={commonStyles.previewTableTh}>Bill No. and Dated</th>
                            <th style={commonStyles.previewTableTh}>Amount ₹</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td style={commonStyles.previewTableTd}>1</td>
                            <td style={{...commonStyles.previewTableTd, textAlign: 'left'}}>M/s {formData.vendorName}</td>
                            <td style={commonStyles.previewTableTd}>{formData.invoiceNo} & {getDisplayDate(formData.invoiceDate)}</td>
                            <td style={{...commonStyles.previewTableTd, textAlign: 'right'}}>{formData.totalSanctionedAmount.toLocaleString('en-IN')}/-</td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colSpan="3" style={{...commonStyles.previewTableTd, textAlign: 'center', fontWeight: 'bold'}}>Total inclusive of GST</td>
                            <td style={{...commonStyles.previewTableTd, textAlign: 'right', fontWeight: 'bold'}}>{formData.totalSanctionedAmount.toLocaleString('en-IN')}/-</td>
                        </tr>
                    </tfoot>
                </table>

                <p style={{ marginTop: '1rem' }}>
                    (Rupees {numToWords(formData.totalSanctionedAmount)} only)
                </p>

                <div style={{ textAlign: 'center', marginTop: '8rem' }}>
                    <p style={{ fontWeight: 'bold', margin: 0 }}>HEAD OF THE DEPARTMENT</p>
                </div>
            </div>
        );
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async (isCompleting = false) => {
        setIsLoading(true);
        try {
            const payload = { ...formData, isCompleted: isCompleting };
            const res = await fetch(`http://localhost:5000/api/afabstract/${purchaseId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Failed to save Abstract data.");
            
            const savedData = await res.json();
            setFormData(savedData);
            // UPDATE THE STATE VARIABLE
            setIsCompleted(savedData.isCompleted);
            alert(isCompleting ? "Step 12 Completed!" : "Draft saved!");

            if (isCompleting) {
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ currentStep: 12 }),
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
            <h1 style={commonStyles.header}>Abstract (Step 12)</h1>
            <div style={commonStyles.formSection}>
                {isLoading ? <p>Loading...</p> : (
                    <>
                        <h2 style={{...commonStyles.header, fontSize: '1.2rem'}}>Summary of Purchase</h2>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Subject (from Step 10)</label>
                            <input type="text" value={formData.subject} readOnly style={commonStyles.readOnlyInput} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Vendor (from Step 10)</label>
                            <input type="text" value={formData.vendorName} readOnly style={commonStyles.readOnlyInput} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Final Amount (from Step 10)</label>
                            <input type="text" value={`₹ ${formData.totalSanctionedAmount.toLocaleString('en-IN')}`} readOnly style={commonStyles.readOnlyInput} />
                        </div>
                        <hr style={{borderColor: '#415A77', margin: '2rem 0'}}/>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Abstract Content (For internal reference, not shown on PDF)</label>
                            <textarea 
                                name="abstractContent" 
                                value={formData.abstractContent} 
                                onChange={handleChange} 
                                style={commonStyles.textarea}
                                placeholder="Enter any notes or summary for this purchase..."
                            />
                        </div>
                    </>
                )}
            </div>
            {/* BUTTONS ARE NOW CORRECTED TO USE THE isCompleted STATE VARIABLE */}
            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button onClick={() => generatePdf(`${formData.purchaseId}-abstract.pdf`)} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Generate & Download PDF</button>
                <button onClick={() => handleSave(false)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Save Draft</button>
                <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(isCompleted && commonStyles.buttonDisabled) }}>
                    {isCompleted ? 'Step 12 Completed' : 'Complete Step & Proceed'}
                </button>
                 <button onClick={onNextStep} disabled={!isCompleted} style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(!isCompleted ? commonStyles.buttonDisabled : {}) }}>
                    Proceed to Next Step
                </button>
            </div>

            <h2 style={{...commonStyles.header, fontSize: '1.5rem', marginTop: '3rem'}}>PDF Preview</h2>
            <div style={commonStyles.previewSection}>
                {generateHtmlPreviewContent()}
            </div>
        </div>
    );
}

export default AfAbstract;