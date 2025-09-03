import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import logo from './anna_university_logo.png';

const commonStyles = {
    container: {
        backgroundColor: '#0D1B2A',
        color: '#E0E1DD',
        minHeight: '100vh',
        padding: '2rem',
        fontFamily: 'Inter, sans-serif',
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
        overflowX: 'auto',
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
        overflowX: 'auto',
    },
    previewContent: {
        fontFamily: 'Times New Roman, serif',
        lineHeight: '1.4',
        padding: '20mm',
        boxSizing: 'border-box',
    },
    previewHeader: {
        textAlign: 'center',
        fontSize: '1.5rem',
        fontWeight: 'bold',
        marginBottom: '1rem',
    },
    previewText: {
        fontSize: '1rem',
        marginBottom: '1rem',
    },
    previewTable: {
        width: '100%',
        borderCollapse: 'collapse',
        marginTop: '1rem',
        marginBottom: '2rem',
    },
    previewTableTh: {
        border: '1px solid #000',
        padding: '8px',
        backgroundColor: '#f2f2f2',
        textAlign: 'left',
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

// Function to convert number to words
const numToWords = (num) => {
    const a = ['', 'one ', 'two ', 'three ', 'four ', 'five ', 'six ', 'seven ', 'eight ', 'nine ', 'ten ', 'eleven ', 'twelve ', 'thirteen ', 'fourteen ', 'fifteen ', 'sixteen ', 'seventeen ', 'eighteen ', 'nineteen '];
    const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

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

    result = result.replace(/\s+/g, ' ').trim().replace(/and/g, '').replace(' ', ' and ').replace('hundred and ', 'hundred ').replace(/zero/g, '').trim() + ' only';
    return result;
};

function AfSanction({ purchaseId, onNextStep, onPreviousStep }) {
    const [formData, setFormData] = useState({
        purchaseId: purchaseId || '',
        procsNo: '',
        procsDate: getFormattedDate(),
        subject: '',
        totalSanctionedAmount: 0,
        vendorName: '',
        accountHead: '4.2.25 DCSE (xxv) Computer / Equipments Maintenance',
        budgetAllotment: 1500000,
        amountIncurred: 0,
        balanceAmount: 0,
        sanctionRegisterSlNo: 19,
        sanctionRegisterPageNo: 22,
        sanctionRegisterYear: '2023-2024',
        isCompleted: false,
        headOfDepartmentName: '',
        headOfDepartmentDesignation: '',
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
                    responseStep1,
                    responseStep4,
                    responseStep5, 
                    responseStep6,
                    responseStep10,
                ] = await Promise.all([
                    fetch(`http://localhost:5000/api/afminutesmeeting/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afcomparativestatement/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afmeetingintimation/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afminutesgeneral/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afsanction/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                ]);

                const dataStep1 = responseStep1;
                const dataStep6 = responseStep6;
                const dataStep5 = responseStep5;
                const existingData = responseStep10;
                const sanctionedAmount = parseFloat(dataStep6.negotiatedQuotation?.totalCost) || 0;
                const amountIncurred = sanctionedAmount; 
                const balanceAmount = (parseFloat(existingData.budgetAllotment) || formData.budgetAllotment) - amountIncurred;

                const combinedData = {
                    ...formData,
                    ...existingData,
                    purchaseId: purchaseId,
                    procsNo: existingData.procsNo || `Proc.No.DCSE/25GF-19/Purchase of SMF Batteries 102 Nos/${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
                    procsDate: existingData.procsDate || getFormattedDate(),
                    subject: existingData.subject || dataStep1.subject || '',
                    totalSanctionedAmount: existingData.totalSanctionedAmount || sanctionedAmount,
                    sanctionedAmountInWords: existingData.sanctionedAmountInWords || (sanctionedAmount > 0 ? numToWords(sanctionedAmount) : ''),
                    vendorName: existingData.vendorName || dataStep6.negotiatedQuotation?.firmName || '',
                    accountHead: existingData.accountHead || '4.2.25 DCSE (xxv) Computer / Equipments Maintenance',
                    budgetAllotment: parseFloat(existingData.budgetAllotment) || formData.budgetAllotment,
                    amountIncurred: existingData.amountIncurred || amountIncurred,
                    balanceAmount: existingData.balanceAmount || balanceAmount,
                    sanctionRegisterSlNo: existingData.sanctionRegisterSlNo || 19,
                    sanctionRegisterPageNo: existingData.sanctionRegisterPageNo || 22,
                    sanctionRegisterYear: existingData.sanctionRegisterYear || '2023-2024',
                    headOfDepartmentName: existingData.headOfDepartmentName || dataStep5.headName || 'Dr.S.Valli',
                    headOfDepartmentDesignation: existingData.headOfDepartmentDesignation || dataStep5.headDesignation || 'Professor & Head',
                };

                setFormData(combinedData);
                setIsCompleted(existingData.isCompleted || false);

                if (existingData.purchaseId) {
                    setStatus('Existing draft loaded successfully.');
                    setMessageType('success');
                } else {
                    setStatus('No existing draft found. Data from previous steps loaded.');
                    setMessageType('warning');
                }
            } catch (error) {
                console.error('Error loading data for Sanction Order:', error);
                setStatus('Failed to load data for Step 10: ' + error.message);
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
        setFormData(prevData => {
            let updatedValue = value;
            if (name === 'totalSanctionedAmount' || name === 'budgetAllotment' || name === 'amountIncurred') {
                updatedValue = parseFloat(value) || 0;
            }

            const newFormData = { ...prevData, [name]: updatedValue };

            if (name === 'totalSanctionedAmount') {
                newFormData.sanctionedAmountInWords = updatedValue > 0 ? numToWords(updatedValue) : '';
                newFormData.amountIncurred = updatedValue;
                newFormData.balanceAmount = newFormData.budgetAllotment - newFormData.amountIncurred;
            } else if (name === 'budgetAllotment') {
                newFormData.balanceAmount = updatedValue - newFormData.amountIncurred;
            } else if (name === 'amountIncurred') {
                newFormData.balanceAmount = newFormData.budgetAllotment - updatedValue;
            }

            return newFormData;
        });
    };

    const handleSave = async (isFinal = false) => {
        setIsLoading(true);
        setStatus("");
        setMessageType("");
        try {
            if (!formData.purchaseId || !formData.procsNo || !formData.vendorName || !formData.subject || formData.totalSanctionedAmount <= 0) {
                throw new Error('Required fields (Procs.No, Subject, Sanctioned Amount, Vendor Name) must be filled.');
            }

            const url = `http://localhost:5000/api/afsanction/${formData.purchaseId}`;
            const payload = { ...formData, isCompleted: isFinal };

            const response = await fetch(url, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error("Server error response:", errorData);
                throw new Error(errorData.message || "Failed to save");
            }
            
            setIsCompleted(isFinal);
            setStatus(isFinal ? "Step 10 Completed successfully" : "Draft saved");
            setMessageType("success");
            
            if (isFinal) {
                // This updates the current step to 10
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ currentStep: 10 }),
                });

                // This function call allows the parent component to navigate to the next step (11)
                if (onNextStep) {
                    onNextStep();
                }
            }
        } catch (e) {
            console.error("Error saving data:", e);
            setStatus(`Error: ${e.message}`);
            setMessageType("error");
        } finally {
            setIsLoading(false);
        }
    };
    
    const generatePdf = (fileName) => {
        const input = document.getElementById('pdf-preview-content');
        if (!input) {
            console.error('Element not found: pdf-preview-content');
            return;
        }

        html2canvas(input, {
            scale: 2, 
            useCORS: true,
            scrollY: -window.scrollY,
        }).then((canvas) => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4'); 
            const imgWidth = 210; 
            const pageHeight = 297; 
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;

            while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            pdf.save(fileName);
        }).catch(error => {
            console.error('Error generating PDF:', error);
            setStatus('Failed to generate PDF. Please try again.');
            setMessageType('error');
        });
    };

    const generateHtmlPreviewContent = () => {
        if (isLoading) {
            return <p style={{ color: 'black' }}>Loading preview...</p>;
        }

        const sanctionText = `Sanction is hereby accorded for a sum not exceeding Rs.${formData.totalSanctionedAmount.toLocaleString('en-IN')}/- (Rupees ${numToWords(formData.totalSanctionedAmount)} only) towards payment for purchase of ${formData.subject || '[Item Name]'} from M/s. ${formData.vendorName || '[Vendor Name]'}.`;
        const debitableText = `The above expenditure is debitable under the Head of Account General Fund M.H.No. ${formData.accountHead}.`;
        const sanctionedEntryText = `The sanctioned amount has been entered in the Sanction Register of the above head of account vide Sl.No. ${formData.sanctionRegisterSlNo} Page No. ${formData.sanctionRegisterPageNo} for the year ${formData.sanctionRegisterYear}.`;

        return (
            <div style={commonStyles.previewContent} id="pdf-preview-content">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', gap: '20px' }}>
                    <img src={logo} alt="Anna University Logo" style={{ height: '80px' }} />
                    <div style={{ textAlign: 'center' }}>
                        <p style={{ fontWeight: 'bold', fontSize: '1rem', margin: '0' }}>DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING</p>
                        <p style={{ fontWeight: 'bold', fontSize: '1rem', margin: '0' }}>COLLEGE OF ENGINEERING, GUINDY CAMPUS</p>
                        <p style={{ fontWeight: 'bold', fontSize: '1rem', margin: '0' }}>ANNA UNIVERSITY, CHENNAI – 600 025</p>
                    </div>
                </div>
                <hr style={{ borderTop: '1px solid #000', margin: '1rem auto', width: '80%' }} />

                <p style={{ margin: '0', fontWeight: 'bold' }}>{(formData.headOfDepartmentName || '').toUpperCase()}</p>
                <p style={{ margin: '0 0 1rem 0' }}>{(formData.headOfDepartmentDesignation || '').toUpperCase()}</p>

                <p style={{ margin: '0', fontWeight: 'normal' }}>
                    Proc.No. {formData.procsNo} Dated: {getDisplayDate(formData.procsDate)}
                </p>
                <p style={{ marginBottom: '1.5rem', fontWeight: 'bold' }}>
                    Sub: {formData.subject || '[Subject]'} – Payment for Purchase of Sanction – Accorded.
                </p>
                <p style={{ marginBottom: '1rem' }}>
                    {sanctionText}
                </p>
                <p style={{ marginBottom: '1rem' }}>
                    {debitableText}
                </p>
                <p style={{ marginBottom: '1.5rem' }}>
                    {sanctionedEntryText}
                </p>

                <table style={commonStyles.previewTable}>
                    <tbody>
                        <tr>
                            <td style={{ ...commonStyles.previewTableTd, fontWeight: 'bold', width: '35%' }}>Head of Account</td>
                            <td style={commonStyles.previewTableTd}>M.H.No.{formData.accountHead}</td>
                        </tr>
                        <tr>
                            <td style={{ ...commonStyles.previewTableTd, fontWeight: 'bold', width: '35%' }}>Budget Allotment in BE</td>
                            <td style={commonStyles.previewTableTd}>Rs.{formData.budgetAllotment.toLocaleString('en-IN')}/-</td>
                        </tr>
                        <tr>
                            <td style={{ ...commonStyles.previewTableTd, fontWeight: 'bold', width: '35%' }}>Amount incurred so far (including this proceeding)</td>
                            <td style={commonStyles.previewTableTd}>Rs.{formData.amountIncurred.toLocaleString('en-IN')}/-</td>
                        </tr>
                        <tr>
                            <td style={{ ...commonStyles.previewTableTd, fontWeight: 'bold', width: '35%' }}>Balance amount</td>
                            <td style={commonStyles.previewTableTd}>Rs.{formData.balanceAmount.toLocaleString('en-IN')}/-</td>
                        </tr>
                    </tbody>
                </table>

                <div style={{ textAlign: 'right', marginTop: '4rem' }}>
                    <p style={{ fontWeight: 'bold', margin: '0' }}>HEAD, DCSE</p>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <p style={{ margin: '0' }}>To</p>
                    <p style={{ margin: '0' }}>The Professor and Head,</p>
                    <p style={{ margin: '0' }}>Department of CSE, Anna University</p>
                    <p style={{ margin: '0', marginTop: '1rem' }}>Copy to: Bill</p>
                </div>
            </div>
        );
    };

    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Sanction (Step 10)</h1>
            {status && (
                <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>{status}</div>
            )}
            
            <div style={commonStyles.formSection}>
                <h2 className="text-xl font-semibold text-blue-300 mb-4">Sanction Details</h2>
                
                {isLoading ? (
                    <p>Loading form data...</p>
                ) : (
                    <>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Procs.No.</label>
                            <input type="text" name="procsNo" value={formData.procsNo} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Dated</label>
                            <input type="date" name="procsDate" value={formData.procsDate} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Subject</label>
                            <input type="text" name="subject" value={formData.subject} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Total Sanctioned Amount</label>
                            <input type="number" name="totalSanctionedAmount" value={formData.totalSanctionedAmount} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Sanctioned Amount in Words</label>
                            <input type="text" name="sanctionedAmountInWords" value={formData.sanctionedAmountInWords} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Vendor Name</label>
                            <input type="text" name="vendorName" value={formData.vendorName} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Head of Account</label>
                            <input type="text" name="accountHead" value={formData.accountHead} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Budget Details (Hardcoded from Doc)</h3>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Budget Allotment in BE ({formData.sanctionRegisterYear})</label>
                            <input type="number" name="budgetAllotment" value={formData.budgetAllotment} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Amount Incurred so far</label>
                            <input type="number" name="amountIncurred" value={formData.amountIncurred} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Balance amount</label>
                            <input type="number" name="balanceAmount" value={formData.balanceAmount} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Head of Department Name</label>
                            <input type="text" name="headOfDepartmentName" value={formData.headOfDepartmentName} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Head of Department Designation</label>
                            <input type="text" name="headOfDepartmentDesignation" value={formData.headOfDepartmentDesignation} onChange={handleChange} style={commonStyles.input} />
                        </div>
                    </>
                )}
            </div>

            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button onClick={() => generatePdf(`${formData.purchaseId}-sanction.pdf`)} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Generate & Download PDF</button>
                <button onClick={() => handleSave(false)} disabled={isLoading} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}>Save Draft</button>
                <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.primaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}) }}>
                    {isCompleted ? 'Step 10 Completed' : 'Complete Step & Proceed'}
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

export default AfSanction;