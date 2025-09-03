import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import logo from './anna_university_logo.png'; // Import the logo

const commonStyles = {
    container: {
        backgroundColor: '#0D1B2A',
        color: '#E0E1DD',
        minHeight: '100vh',
        padding: '2rem',
        fontFamily: 'sans-serif',
    },
    header: {
        color: '#3A8DFF',
        textAlign: 'center',
        marginBottom: '2rem',
    },
    formSection: {
        backgroundColor: '#162E4D',
        padding: '2rem',
        borderRadius: '1.2rem',
        boxShadow: '0 5px 15px rgba(0,0,0,0.4)',
        marginBottom: '2rem',
    },
    formGroup: {
        marginBottom: '1.5rem',
    },
    label: {
        display: 'block',
        marginBottom: '0.5rem',
        fontWeight: 'bold',
        color: '#E0E1DD',
    },
    input: {
        width: '100%',
        padding: '0.75rem',
        borderRadius: '0.5rem',
        border: '1px solid #415A77',
        backgroundColor: '#0D1B2A',
        color: '#E0E1DD',
        fontSize: '1rem',
    },
    readOnlyInput: {
        backgroundColor: '#2A405A',
        color: '#E0E1DD',
        cursor: 'not-allowed',
        padding: '0.75rem',
        borderRadius: '0.5rem',
        border: '1px solid #415A77',
        wordWrap: 'break-word',
    },
    textarea: {
        width: '100%',
        padding: '0.75rem',
        borderRadius: '0.5rem',
        border: '1px solid #415A77',
        backgroundColor: '#0D1B2A',
        color: '#E0E1DD',
        fontSize: '1rem',
        minHeight: '60px',
        resize: 'vertical',
    },
    buttonContainer: {
        display: 'flex',
        justifyContent: 'center',
        gap: '1rem',
        marginTop: '2rem',
        flexWrap: 'wrap',
    },
    button: {
        padding: '0.75rem 1.5rem',
        borderRadius: '0.5rem',
        border: 'none',
        cursor: 'pointer',
        fontWeight: 'bold',
        transition: 'background-color 0.3s ease, transform 0.1s ease',
    },
    buttonDisabled: {
        backgroundColor: '#415A77',
        color: '#9E9E9E',
        cursor: 'not-allowed',
    },
    primaryButton: {
        backgroundColor: '#3A8DFF',
        color: '#FFFFFF',
    },
    secondaryButton: {
        backgroundColor: '#415A77',
        color: '#E0E1DD',
    },
    successButton: {
        backgroundColor: '#28a745',
        color: '#FFFFFF',
    },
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
        lineHeight: '1.4',
        padding: '20mm',
        fontSize: '10pt',
    },
    previewTable: {
        width: '100%',
        borderCollapse: 'collapse',
        marginTop: '1rem',
        marginBottom: '2rem',
        fontSize: '0.9rem',
    },
    previewTableTh: {
        border: '1px solid #000',
        padding: '8px',
        backgroundColor: '#f2f2f2',
        textAlign: 'center',
    },
    previewTableTd: {
        border: '1px solid #000',
        padding: '8px',
    },
    statusMessageContainer: {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '1rem',
        borderRadius: '0.5rem',
        fontWeight: 'bold',
        zIndex: 1000,
        boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
        transition: 'opacity 0.5s ease',
        maxWidth: '320px',
    },
    success: {
        backgroundColor: '#28a745',
        color: '#fff',
    },
    error: {
        backgroundColor: '#dc3545',
        color: '#fff',
    },
    warning: {
        backgroundColor: '#ffc107',
        color: '#343a40',
    },
};

const getFormattedDate = (date = new Date()) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getDisplayDate = (dateString) => {
    if (!dateString) return '[DD.MM.YYYY]';
    const parts = dateString.split('-');
    if (parts.length === 3) {
        return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }
    return dateString;
};

const numToWords = (num) => {
    const a = ['', 'one ', 'two ', 'three ', 'four ', 'five ', 'six ', 'seven ', 'eight ', 'nine ', 'ten ', 'eleven ', 'twelve ', 'thirteen ', 'fourteen ', 'fifteen ', 'sixteen ', 'seventeen ', 'eighteen ', 'nineteen '];
    const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    const g = ['', 'thousand', 'lakh', 'crore'];

    const numToStr = (n, s) => {
        let res = '';
        if (n >= 100) {
            res += a[Math.floor(n / 100)] + 'hundred ';
            n %= 100;
        }
        if (n > 19) {
            res += b[Math.floor(n / 10)] + ' ' + a[n % 10];
        } else {
            res += a[n];
        }
        if (n > 0) {
            res += s + ' ';
        }
        return res;
    };

    let result = '';
    let crore = Math.floor(num / 10000000);
    num %= 10000000;
    let lakh = Math.floor(num / 100000);
    num %= 100000;
    let thousand = Math.floor(num / 1000);
    num %= 1000;

    if (crore > 0) result += numToStr(crore, 'crore');
    if (lakh > 0) result += numToStr(lakh, 'lakh');
    if (thousand > 0) result += numToStr(thousand, 'thousand');
    if (num > 0) result += numToStr(num, '');

    result = result.replace(/\s+/g, ' ').trim();
    if (result === '') return 'zero';
    return result.charAt(0).toUpperCase() + result.slice(1);
};


function AfAuditRemark({ purchaseId, onNextStep, onPreviousStep }) {
    const [formData, setFormData] = useState({
        purchaseId: purchaseId || '',
        lrNo: '',
        date: getFormattedDate(),
        headName: '',
        headDesignation: '',
        subject: '',
        refDetails: '',
        totalCost: 0,
        vendorName: '',
        vendorAddress: '',
        isCompleted: false,
    });

    const [isLoading, setIsLoading] = useState(true);
    const [status, setStatus] = useState('Loading content...');
    const [messageType, setMessageType] = useState('info');
    const [isCompleted, setIsCompleted] = useState(false);

    useEffect(() => {
        if (!purchaseId) {
            setStatus('Error: No Purchase ID found.');
            setMessageType('error');
            setIsLoading(false);
            return;
        }

        const loadData = async () => {
            try {
                const [
                    responseStep3,
                    responseStep6,
                    responseStep7
                ] = await Promise.all([
                    fetch(`http://localhost:5000/api/afenquiryform/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afminutesgeneral/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afauditremark/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                ]);

                const dataStep3 = responseStep3;
                const dataStep6 = responseStep6;
                const existingData = responseStep7;
                
                const vendorNameFromStep3 = dataStep3.vendorsForEnquiry?.[0]?.name || '';
                const vendorAddressFromStep3 = dataStep3.vendorsForEnquiry?.[0]?.address || '';

                const combinedData = {
                    headName: existingData.headName || dataStep3.headName || 'Dr. S.Valli',
                    headDesignation: existingData.headDesignation || dataStep3.headDesignation || 'Professor & Head',
                    lrNo: existingData.lrNo || dataStep3.lrNo || 'DCSE/Batteries/2023-2024',
                    date: existingData.date || getFormattedDate(),
                    subject: existingData.subject || dataStep6.subject || '',
                    refDetails: existingData.refDetails || `The Vice Chancellors approval dated ${getDisplayDate(dataStep6.minutesDate || '31.10.2023')} `,
                    totalCost: existingData.totalCost || dataStep6.negotiatedQuotation?.totalCost || 0,
                    vendorName: existingData.vendorName || vendorNameFromStep3,
                    vendorAddress: existingData.vendorAddress || vendorAddressFromStep3,
                    isCompleted: existingData.isCompleted || false,
                };

                setFormData(prevData => ({ ...prevData, ...combinedData }));
                setIsCompleted(combinedData.isCompleted);

                if (responseStep7.purchaseId) {
                    setStatus('Existing draft loaded successfully.');
                    setMessageType('success');
                } else {
                    setStatus('No existing draft found. Data from previous steps loaded.');
                    setMessageType('warning');
                }
            } catch (error) {
                console.error('Error loading data for Audit Remark:', error);
                setStatus('Failed to load data for Step 7: ' + error.message);
                setMessageType('error');
                setIsCompleted(false);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [purchaseId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({ ...prevData, [name]: value }));
    };

    const handleNumberChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({ ...prevData, [name]: value === '' ? '' : Number(value) }));
    };

    const handleSave = async (isCompleting = false) => {
        setIsLoading(true);
        setStatus('');
        setMessageType('');
        try {
            const requiredFields = {
                'Purchase ID': formData.purchaseId,
                'Lr.No': formData.lrNo,
                'Date': formData.date,
                'Head Name': formData.headName,
                'Head Designation': formData.headDesignation,
                'Subject': formData.subject,
                'Total Cost': formData.totalCost,
                'Vendor Name': formData.vendorName,
                'Vendor Address': formData.vendorAddress,
            };

            let missingFields = [];
            for (const [key, value] of Object.entries(requiredFields)) {
                if (!value || (typeof value === 'string' && value.trim() === '') || (typeof value === 'number' && value === 0 && key.includes('Cost'))) {
                    missingFields.push(key);
                }
            }

            if (missingFields.length > 0) {
                throw new Error(`The following required fields are missing or empty: ${missingFields.join(', ')}. Please ensure all fields are populated.`);
            }

            const url = `http://localhost:5000/api/afauditremark/${formData.purchaseId}`;
            const payload = { ...formData, isCompleted: isCompleting };

            const response = await fetch(url, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to save or update draft.');
            }

            const responseData = await response.json();
            setIsCompleted(responseData.isCompleted || false);
            setStatus(isCompleting ? 'Step 7 completed and saved successfully!' : 'Draft saved successfully!');
            setMessageType('success');

            if (isCompleting && responseData.isCompleted) {
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ currentStep: 7 }),
                });
            }
        } catch (err) {
            console.error('Error saving/updating draft:', err);
            setStatus(`Error: ${err.message}`);
            setMessageType('error');
        } finally {
            setIsLoading(false);
        }
    };
    
    const generatePdf = (fileName) => {
        const doc = new jsPDF('p', 'mm', 'a4');
        const margin = 20;
        let yPos = margin;
        const pageWidth = doc.internal.pageSize.getWidth();
        const lineHeight = 7;
        
        // Header
        doc.addImage(logo, 'PNG', pageWidth / 2 - 15, yPos, 30, 30);
        yPos += 35;
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text("DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING", pageWidth / 2, yPos, { align: 'center' });
        yPos += lineHeight - 2;
        doc.text("COLLEGE OF ENGINEERING GUINDY CAMPUS", pageWidth / 2, yPos, { align: 'center' });
        yPos += lineHeight - 2;
        doc.text("ANNA UNIVERSITY, CHENNAI - 600 025", pageWidth / 2, yPos, { align: 'center' });
        yPos += lineHeight + 5;

        doc.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 5;

        // Content
        doc.setFont(undefined, 'normal');
        doc.text(formData.headName, margin, yPos);
        doc.text(formData.headDesignation, margin, yPos + lineHeight - 2);
        doc.text(`Lr.No. ${formData.lrNo}`, margin, yPos + 2 * lineHeight);
        doc.text(`Dated: ${getDisplayDate(formData.date)}`, pageWidth - margin, yPos + 2 * lineHeight, { align: 'right' });
        yPos += 5 * lineHeight;

        doc.text('To', margin, yPos);
        yPos += lineHeight;
        doc.text('The Assistant Director,', margin, yPos);
        yPos += lineHeight;
        doc.text('Internal Audit I,', margin, yPos);
        yPos += lineHeight;
        doc.text('Anna University,', margin, yPos);
        yPos += lineHeight;
        doc.text('Chennai - 25.', margin, yPos);
        yPos += lineHeight * 2;

        doc.setFont(undefined, 'bold');
        let subText = `Sub: DCSE - Purchase of ${formData.subject} - Audit Remarks for Placing Order - Reg.`;
        doc.text(subText, margin, yPos, { maxWidth: pageWidth - 2 * margin });
        yPos += lineHeight;
        doc.text('Ref: ' + formData.refDetails, margin, yPos, { maxWidth: pageWidth - 2 * margin });
        yPos += lineHeight * 2;
        doc.setFont(undefined, 'normal');

        const mainBodyText1 = `As per the above references cited, the Vice Chancellors approval has been obtained for the purchase of ${formData.subject}. The purchase committee of the department met on ${getDisplayDate(formData.date)} and recommended to place order with M/s. ${formData.vendorName}, ${formData.vendorAddress} for a total cost of Rs. ${formData.totalCost.toLocaleString('en-IN')}/- (Rupees ${numToWords(formData.totalCost)} only) (Inclusive all Taxes). It is requested to offer your remarks for placing order to M/s. ${formData.vendorName}, Chennai 32.`;
        const splitBody1 = doc.splitTextToSize(mainBodyText1, pageWidth - 2 * margin);
        doc.text(splitBody1, margin, yPos);
        yPos += splitBody1.length * lineHeight + lineHeight; // Add extra line space for the new paragraph

        const mainBodyText2 = `I enclose herewith a purchase file and Stock Register(Vol.V) for your kind reference.`;
        const splitBody2 = doc.splitTextToSize(mainBodyText2, pageWidth - 2 * margin);
        doc.text(splitBody2, margin, yPos);
        yPos += splitBody2.length * lineHeight + 5;

        doc.text('Thanking you,', margin, yPos);
        yPos += lineHeight * 2;

        doc.text('Yours faithfully,', pageWidth - margin, yPos, { align: 'right' });
        yPos += lineHeight;
        doc.text('HEAD OF THE DEPARTMENT', pageWidth - margin, yPos, { align: 'right' });

        doc.save(fileName);
    };

    const generateHtmlPreviewContent = () => {
        if (isLoading) {
            return <p style={{ color: 'black' }}>Loading preview...</p>;
        }
        
        const displayTotalCost = formData.totalCost ? formData.totalCost.toLocaleString('en-IN') : '0';
        const displayTotalCostWords = numToWords(formData.totalCost);
        const meetingDate = getDisplayDate(formData.date);

        return (
            <div style={commonStyles.previewContent} id="pdf-preview-content">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', gap: '20px' }}>
                    <img src={logo} alt="Anna University Logo" style={{ height: '80px' }} />
                    <div style={{ textAlign: 'center' }}>
                        <p style={{ fontWeight: 'bold', fontSize: '1rem', margin: '0' }}>
                            DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING
                        </p>
                        <p style={{ fontWeight: 'bold', fontSize: '1rem', margin: '0' }}>
                            COLLEGE OF ENGINEERING GUINDY CAMPUS
                        </p>
                        <p style={{ fontWeight: 'bold', fontSize: '1rem', margin: '0' }}>
                            ANNA UNIVERSITY, CHENNAI – 600 025.
                        </p>
                    </div>
                </div>
                <hr style={{ borderTop: '1px solid #000', margin: '1rem auto', width: '80%' }} />
                
                <p style={{ textAlign: 'right', fontSize: '0.8rem' }}>Date: {getDisplayDate(formData.date)}</p>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
                    <div>
                        <p style={{ fontWeight: 'bold', margin: '0' }}>{formData.headName}</p>
                        <p style={{ margin: '0' }}>{formData.headDesignation}</p>
                    </div>
                    <div>
                        <p style={{ fontWeight: 'bold', margin: '0' }}>Lr.No. {formData.lrNo}</p>
                    </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <p>To</p>
                    <p>The Assistant Director,</p>
                    <p>Internal Audit I,</p>
                    <p>Anna University,</p>
                    <p>Chennai - 25.</p>
                </div>
                
                <p style={{ marginTop: '2rem' }}>Sir,</p>
                <p style={{ marginTop: '1rem', fontWeight: 'bold' }}>Sub: DCSE - Purchase of {formData.subject} - Audit Remarks for Placing Order - Reg.</p>
                <p style={{ fontWeight: 'bold' }}>Ref: {formData.refDetails}</p>

                <p style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>
                    As per the above references cited, the Vice Chancellors approval has been obtained for the purchase of {formData.subject}. The purchase committee of the department met on {meetingDate} and recommended to place order with M/s. {formData.vendorName}, {formData.vendorAddress} for a total cost of Rs. {displayTotalCost}/- (Rupees {displayTotalCostWords} only) (Inclusive all Taxes). It is requested to offer your remarks for placing order to M/s. {formData.vendorName}, Chennai 32.
                </p>
                <p>
                    I enclose herewith a purchase file and Stock Register(Vol.V) for your kind reference.
                </p>

                <p style={{ marginTop: '2rem' }}>Thanking you,</p>
                <div style={{ textAlign: 'right', marginTop: '2rem' }}>
                    <p style={{ margin: 0 }}>Yours faithfully,</p>
                    <div style={{ height: '50px' }}></div>
                    <p style={{ fontWeight: 'bold', margin: 0 }}>HEAD OF THE DEPARTMENT</p>
                </div>
            </div>
        );
    };

    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Audit Remark (Step 7)</h1>
            {status && <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>{status}</div>}
            <div style={commonStyles.formSection}>
                <h2 className="text-xl font-semibold text-blue-300 mb-4">Audit Remark Details</h2>
                {isLoading ? (
                    <p>Loading form data...</p>
                ) : (
                    <>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Purchase ID</label>
                            <p style={commonStyles.readOnlyInput}>{formData.purchaseId}</p>
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Lr.No</label>
                            <p style={commonStyles.readOnlyInput}>{formData.lrNo}</p>
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Date</label>
                            <p style={commonStyles.readOnlyInput}>{getDisplayDate(formData.date)}</p>
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Subject</label>
                            <p style={commonStyles.readOnlyInput}>{formData.subject}</p>
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Reference Details</label>
                            <p style={commonStyles.readOnlyInput}>{formData.refDetails}</p>
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Total Cost</label>
                            <input type="number" name="totalCost" value={formData.totalCost} onChange={handleNumberChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Vendor Name</label>
                            <input type="text" name="vendorName" value={formData.vendorName} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Vendor Address</label>
                            <input type="text" name="vendorAddress" value={formData.vendorAddress} onChange={handleChange} style={commonStyles.input} />
                        </div>
                    </>
                )}
            </div>
            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button onClick={() => generatePdf(`${formData.purchaseId}-audit-remark.pdf`)} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Generate & Download PDF</button>
                <button onClick={() => handleSave(false)} disabled={isLoading} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}>Save Draft</button>
                <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}) }}>
                    {isCompleted ? 'Step 7 Completed' : 'Complete Step 7'}
                </button>
                <button onClick={onNextStep} disabled={!isCompleted} style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(!isCompleted ? commonStyles.buttonDisabled : {}) }}>Proceed to Next Step</button>
            </div>
            <h2 className="text-2xl font-bold mt-10 mb-4 text-center text-blue-400">PDF Preview</h2>
            <div style={commonStyles.previewSection}>
                {generateHtmlPreviewContent()}
            </div>
        </div>
    );
}

export default AfAuditRemark;