import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import "jspdf-autotable";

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
        cursor: 'not-allowed',
        color: '#E0E1DD',
        padding: '0.75rem',
        borderRadius: '0.5rem',
        border: '1px solid #415A77',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        marginBottom: '1rem',
    },
    tableHeader: {
        backgroundColor: '#1E2A3B',
        color: '#E0E1DD',
        fontWeight: 'bold',
        padding: '0.75rem',
        textAlign: 'left',
        borderBottom: '2px solid #415A77',
    },
    tableCell: {
        padding: '0.75rem',
        borderBottom: '1px solid #415A77',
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
    },
    previewContent: {
        fontFamily: 'Times New Roman, serif',
        lineHeight: '1.4',
        padding: '20mm',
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
    signatureContainer: {
        display: 'flex',
        justifyContent: 'space-between',
        marginTop: '4rem',
    },
    signatureBlock: {
        textAlign: 'center',
        width: '25%',
    },
    signatureLine: {
        borderTop: '1px solid #000',
        marginBottom: '0.5rem',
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
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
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

    result = result.replace(/ +/g, ' ').trim();
    if (result === '') return 'zero';
    return result.charAt(0).toUpperCase() + result.slice(1);
};


function AfConvenerApproval({ purchaseId, onNextStep, onPreviousStep }) {
    const [formData, setFormData] = useState({
        purchaseId: purchaseId || '',
        refNo: '',
        date: getFormattedDate(),
        subject: '',
        refMinutesDate: '',
        vendor: '',
        itemDetails: [{ description: '', location: '', basicPrice: 0, quantity: 0, totalBasicPrice: 0, gst: 0, totalAmount: 0 }],
        buyBackValue: 0,
        approximateCost: 0,
        headOfAccount: 'M.H.No.4.2.25 – DCSE - (xxv) Computer / Equipment Maintenance',
        budgetAllotted: 0,
        amountIncurred: 0,
        balance: 0,
        approvalStatus: 'pending',
    });

    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('');
    const [messageType, setMessageType] = useState('');
    const [isCompleted, setIsCompleted] = useState(false);
    const [isSubmittedToHOD, setIsSubmittedToHOD] = useState(false);
    const [hodApprovalStatus, setHodApprovalStatus] = useState('pending');
    const [approvingAuthority, setApprovingAuthority] = useState('Vice Chancellor');
    const [gstPercent, setGstPercent] = useState(28); // New state for GST percentage

    useEffect(() => {
        if (!purchaseId) return;

        const loadData = async () => {
            try {
                // Fetch data from Step 1
                const responseStep1 = await fetch(`http://localhost:5000/api/afminutesmeeting/${purchaseId}`);
                const dataStep1 = responseStep1.ok ? await responseStep1.json() : {};

                // Fetch data from Step 2 (current draft)
                const responseStep2 = await fetch(`http://localhost:5000/api/afconvenerapproval/${purchaseId}`);
                const dataStep2 = responseStep2.ok ? await responseStep2.json() : {};
                
                const fetchedItems = dataStep1.itemsToReplace?.length > 0 ? dataStep1.itemsToReplace.map(item => ({
                    description: item.itemDescription || '',
                    location: item.location || '',
                    basicPrice: 0,
                    quantity: item.quantity || 0,
                    totalBasicPrice: 0,
                    gst: 0,
                    totalAmount: 0,
                })) : [{ description: '', location: '', basicPrice: 0, quantity: 0, totalBasicPrice: 0, gst: 0, totalAmount: 0 }];

                setFormData(prevData => {
                    const mergedData = {
                        ...prevData,
                        ...dataStep2,
                        subject: dataStep1.subject || prevData.subject,
                        refMinutesDate: dataStep1.meetingDate || prevData.refMinutesDate,
                        itemDetails: dataStep2.itemDetails && dataStep2.itemDetails.length > 0 ? dataStep2.itemDetails : fetchedItems,
                        refNo: dataStep2.refNo || `DCSE/${dataStep1.subject || 'Purchase'}/${dataStep1.itemsToReplace?.[0]?.location || 'Location'}/${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
                    };

                    const currentItems = mergedData.itemDetails;
                    const totalBasic = currentItems.reduce((sum, item) => sum + (parseFloat(item.basicPrice) || 0) * (parseFloat(item.quantity) || 0), 0);
                    const totalGst = currentItems.reduce((sum, item) => sum + (parseFloat(item.gst) || 0), 0);
                    const totalAmt = currentItems.reduce((sum, item) => sum + (parseFloat(item.totalAmount) || 0), 0);
                    const netTotal = totalAmt - (parseFloat(mergedData.buyBackValue) || 0);
                    const approximated = netTotal > 0 ? Math.ceil(netTotal / 1000) * 1000 : 0;
                    
                    return {
                        ...mergedData,
                        approximateCost: approximated,
                        balance: (parseFloat(mergedData.budgetAllotted) || 0) - (parseFloat(mergedData.amountIncurred) || 0)
                    };
                });

                if (responseStep2.ok) {
                    setIsCompleted(dataStep2.isCompleted || false);
                    setHodApprovalStatus(dataStep2.approvalStatus || 'pending');
                    setStatus('Existing draft for Step 2 loaded successfully.');
                    setMessageType('success');
                } else {
                    setStatus('No existing draft found for Step 2. Data from Step 1 has been loaded.');
                    setMessageType('warning');
                    setIsCompleted(false);
                }
            } catch (error) {
                console.error('Error loading data:', error);
                setStatus('Could not load existing data.');
                setMessageType('error');
                setIsCompleted(false);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, [purchaseId]);

    useEffect(() => {
        if (!formData.purchaseId) return;

        const fetchHodApprovalStatus = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/hod/step2approvalstatus/${formData.purchaseId}`);
                if (!response.ok) throw new Error('Failed to fetch HOD approval status');
                const data = await response.json();

                setHodApprovalStatus(data.approvalStatus || 'pending');
                setIsSubmittedToHOD(!!data.isSubmitted);

                if (data.approvalStatus === 'approved') {
                    setIsCompleted(true);
                    setStatus('HOD has approved Step 2. You may proceed to the next step.');
                    setMessageType('success');
                } else if (data.approvalStatus === 'rejected') {
                    setStatus('HOD has rejected the Step 2 request. Please review and resubmit.');
                    setMessageType('error');
                    setIsCompleted(false);
                } else if (data.approvalStatus === 'pending') {
                    setStatus('Waiting for HOD approval.');
                    setMessageType('warning');
                    setIsCompleted(false);
                }
            } catch (error) {
                console.error('Error fetching HOD approval status:', error);
                setStatus('Could not fetch HOD approval status.');
                setMessageType('error');
            }
        };

        const interval = setInterval(fetchHodApprovalStatus, 15000);
        return () => clearInterval(interval);
    }, [formData.purchaseId]);


    const generatePdf = (fileName) => {
        const input = document.getElementById('pdf-preview-content');
        if (!input) {
            console.error('Element not found: pdf-preview-content');
            return;
        }

        html2canvas(input, {
            scale: 3,
            useCORS: true,
            scrollY: -window.scrollY,
        }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            let position = 0;

            if (pdfHeight < pdf.internal.pageSize.getHeight()) {
                pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
            } else {
                let heightLeft = pdfHeight;
                let pageHeight = pdf.internal.pageSize.getHeight();

                while (heightLeft > 0) {
                    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
                    heightLeft -= pageHeight;
                    position -= pageHeight;
                    if (heightLeft > 0) pdf.addPage();
                }
            }

            pdf.save(fileName);
        }).catch(error => {
            console.error('Error generating PDF:', error);
            setStatus('Failed to generate PDF. Please try again.');
            setMessageType('error');
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({ ...prevData, [name]: value }));
    };

    const handleItemChange = (index, e) => {
        const { name, value } = e.target;
        const newItems = [...formData.itemDetails];
        const numericValue = parseFloat(value);
        if (name === 'description' || name === 'location') {
            newItems[index][name] = value;
        } else {
            newItems[index][name] = isNaN(numericValue) ? 0 : numericValue;
        }
        
        // Recalculate based on the new GST percentage
        const basicPrice = parseFloat(newItems[index].basicPrice) || 0;
        const quantity = parseFloat(newItems[index].quantity) || 0;
        const totalBasicPrice = basicPrice * quantity;
        const gstValue = (totalBasicPrice * (gstPercent / 100));
        const totalAmount = totalBasicPrice + gstValue;

        newItems[index].totalBasicPrice = totalBasicPrice;
        newItems[index].gst = gstValue;
        newItems[index].totalAmount = totalAmount;

        const totalAmountAllItems = newItems.reduce((sum, item) => sum + (parseFloat(item.totalAmount) || 0), 0);
        const netTotalCalculated = totalAmountAllItems - (parseFloat(formData.buyBackValue) || 0);
        const approximatedCostCalculated = netTotalCalculated > 0 ? Math.ceil(netTotalCalculated / 1000) * 1000 : 0;
        
        setFormData(prevData => ({ 
            ...prevData, 
            itemDetails: newItems,
            approximateCost: approximatedCostCalculated,
            balance: (parseFloat(prevData.budgetAllotted) || 0) - (parseFloat(prevData.amountIncurred) || 0)
        }));
    };
    
    const handleBuyBackChange = (e) => {
        const value = parseFloat(e.target.value) || 0;
        const totalAmountAllItems = formData.itemDetails.reduce((sum, item) => sum + (parseFloat(item.totalAmount) || 0), 0);
        const netTotal = totalAmountAllItems - value;
        const approximated = netTotal > 0 ? Math.ceil(netTotal / 1000) * 1000 : 0;

        setFormData(prevData => ({
            ...prevData,
            buyBackValue: value,
            approximateCost: approximated,
        }));
    };

    const handleGstPercentChange = (e) => {
        const value = parseFloat(e.target.value) || 0;
        setGstPercent(value);

        const newItems = formData.itemDetails.map(item => {
            const totalBasicPrice = (parseFloat(item.basicPrice) || 0) * (parseFloat(item.quantity) || 0);
            const gstValue = (totalBasicPrice * (value / 100));
            const totalAmount = totalBasicPrice + gstValue;
            return {
                ...item,
                totalBasicPrice: totalBasicPrice,
                gst: gstValue,
                totalAmount: totalAmount,
            };
        });

        const totalAmountAllItems = newItems.reduce((sum, item) => sum + (parseFloat(item.totalAmount) || 0), 0);
        const netTotalCalculated = totalAmountAllItems - (parseFloat(formData.buyBackValue) || 0);
        const approximatedCostCalculated = netTotalCalculated > 0 ? Math.ceil(netTotalCalculated / 1000) * 1000 : 0;

        setFormData(prevData => ({
            ...prevData,
            itemDetails: newItems,
            approximateCost: approximatedCostCalculated,
        }));
    };


    const handleSave = async (isCompleting = false) => {
        setIsLoading(true);
        setStatus('');
        setMessageType('');
        try {
            if (!formData.purchaseId) throw new Error('Purchase ID is required');

            const url = `http://localhost:5000/api/afconvenerapproval/${formData.purchaseId}`;
            const payload = { ...formData, isCompleted };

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
            setStatus(isCompleting ? 'Step 2 completed and saved successfully!' : 'Draft saved successfully!');
            setMessageType('success');
        } catch (err) {
            console.error('Error saving/updating draft:', err);
            setStatus(`Error: ${err.message}`);
            setMessageType('error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmitToHOD = async () => {
        setIsLoading(true);
        setStatus('');
        setMessageType('');
        try {
            if (!formData.purchaseId) throw new Error('Purchase ID is required');

            const submitUrl = `http://localhost:5000/api/hod/step2requests`;
            const totalItems = formData.itemDetails.reduce((sum, item) => sum + item.quantity, 0);

            const payload = {
                purchaseId: formData.purchaseId,
                subject: formData.subject,
                refNo: formData.refNo,
                date: formData.date,
                vendor: formData.vendor,
                itemDetails: formData.itemDetails,
                buyBackValue: formData.buyBackValue,
                approximateCost: formData.approximateCost,
                headOfAccount: formData.headOfAccount,
                budgetAllotted: formData.budgetAllotted,
                amountIncurred: formData.amountIncurred,
                balance: formData.budgetAllotted - formData.amountIncurred,
                submittedBy: 'ConvenerCommittee',
                submittedAt: new Date().toISOString(),
            };

            const response = await fetch(submitUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const text = await response.text();
                console.error('Server response:', text);
                throw new Error('Failed to submit request to HOD. Server returned non-JSON response.');
            }
            await response.json();

            setIsSubmittedToHOD(true);
            setHodApprovalStatus('pending');
            setStatus('Step 2 request submitted to HOD for approval.');
            setMessageType('success');
        } catch (err) {
            console.error('Error submitting to HOD:', err);
            setStatus(`Error: ${err.message}`);
            setMessageType('error');
        } finally {
            setIsLoading(false);
        }
    };

    const generatePreviewContent = () => {
        const itemDescriptions = formData.itemDetails.map(item => `${item.description} ${item.quantity} Nos`).join(', ');
        const totalItems = formData.itemDetails.reduce((sum, item) => sum + (parseFloat(item.quantity) || 0), 0);
        const approximateCostWords = numToWords(formData.approximateCost);
        const totalBasicPrice = formData.itemDetails.reduce((sum, item) => sum + (parseFloat(item.totalBasicPrice) || 0), 0);
        const totalGST = formData.itemDetails.reduce((sum, item) => sum + (parseFloat(item.gst) || 0), 0);
        const totalAmount = formData.itemDetails.reduce((sum, item) => sum + (parseFloat(item.totalAmount) || 0), 0);

        return (
            <div style={commonStyles.previewContent} id="pdf-preview-content">
                <p style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '1rem' }}>
                    Department of Computer Science and Engineering
                </p>

                <p>Ref.No: {formData.refNo}</p>
                <p>Dated: {formData.date}</p>
                <p style={{ marginTop: '2rem', fontWeight: 'bold', textDecoration: 'underline' }}>Submitted to the {approvingAuthority}:</p>
                <p style={{ marginTop: '2rem', textIndent: '1rem' }}>
                    Sub: DCSE – Purchase of {formData.subject} {itemDescriptions} – Approval – Requested – Reg.
                </p>
                <p style={{ textAlign: 'center' }}>------------</p>

                <p style={{ marginTop: '1rem', textIndent: '1rem' }}>
                    It is submitted that, the following {formData.subject} are not in working condition.
                    The service person inspected the {formData.subject} and suggested to replace with {formData.subject}.
                    The Technical Committee met on {formData.refMinutesDate || '[Date]'} and recommended to replace the {formData.subject}.
                </p>

                <p style={{ marginTop: '1rem', textIndent: '1rem' }}>In this regard, a rough cost estimate was received from {formData.vendor || '[Vendor Name]'}, as detailed below:</p>

                <table style={commonStyles.previewTable}>
                    <thead>
                        <tr>
                            <th style={commonStyles.previewTableTh}>Item Description</th>
                            <th style={commonStyles.previewTableTh}>Location</th>
                            <th style={commonStyles.previewTableTh}>Basic Price `</th>
                            <th style={commonStyles.previewTableTh}>Quantity in Nos.</th>
                            <th style={commonStyles.previewTableTh}>Total Basic Price `</th>
                            <th style={commonStyles.previewTableTh}>GST Value @ {gstPercent}% `</th>
                            <th style={commonStyles.previewTableTh}>Total Amount `</th>
                        </tr>
                    </thead>
                    <tbody>
                        {formData.itemDetails.map((item, index) => (
                            <tr key={index}>
                                <td style={commonStyles.previewTableTd}>{item.description}</td>
                                <td style={commonStyles.previewTableTd}>{item.location}</td>
                                <td style={commonStyles.previewTableTd}>{(parseFloat(item.basicPrice) || 0).toLocaleString('en-IN')}/-</td>
                                <td style={commonStyles.previewTableTd}>{(parseFloat(item.quantity) || 0)}</td>
                                <td style={commonStyles.previewTableTd}>{(parseFloat(item.totalBasicPrice) || 0).toLocaleString('en-IN')}/-</td>
                                <td style={commonStyles.previewTableTd}>@ {gstPercent}% = {(parseFloat(item.gst) || 0).toLocaleString('en-IN')}/-</td>
                                <td style={commonStyles.previewTableTd}>{(parseFloat(item.totalAmount) || 0).toLocaleString('en-IN')}/-</td>
                            </tr>
                        ))}
                        <tr>
                            <td colSpan="4" style={{ ...commonStyles.previewTableTd, textAlign: 'right', fontWeight: 'bold' }}>Total (A)</td>
                            <td style={{ ...commonStyles.previewTableTd, fontWeight: 'bold' }}>{totalBasicPrice.toLocaleString('en-IN')}/-</td>
                            <td style={{ ...commonStyles.previewTableTd, fontWeight: 'bold' }}>{totalGST.toLocaleString('en-IN')}/-</td>
                            <td style={{ ...commonStyles.previewTableTd, fontWeight: 'bold' }}>{totalAmount.toLocaleString('en-IN')}/-</td>
                        </tr>
                        <tr>
                            <td colSpan="6" style={{ ...commonStyles.previewTableTd, textAlign: 'right', fontWeight: 'bold' }}>Less : Buy back value</td>
                            <td style={{ ...commonStyles.previewTableTd, fontWeight: 'bold' }}>(-) {formData.buyBackValue.toLocaleString('en-IN')}/-</td>
                        </tr>
                        <tr>
                            <td colSpan="6" style={{ ...commonStyles.previewTableTd, textAlign: 'right', fontWeight: 'bold' }}>Grand Total (A-B)</td>
                            <td style={{ ...commonStyles.previewTableTd, fontWeight: 'bold' }}>{(totalAmount - formData.buyBackValue).toLocaleString('en-IN')}/-</td>
                        </tr>
                    </tbody>
                </table>

                <p style={{ textIndent: '1rem' }}>The approximate cost involved in this purchase is `.` {formData.approximateCost.toLocaleString('en-IN')}/- ({approximateCostWords} only) including price escalation. The expenditure may be debited under the head of account “{formData.headOfAccount}”.</p>
                <p style={{ textIndent: '1rem' }}>It is requested that approval may be given for purchase of {totalItems} Nos. of {formData.subject} as per purchase procedure (quotations will be called from various firms).</p>
                <p style={{ marginTop: '2rem' }}>For approval please,</p>
                <div style={commonStyles.signatureContainer}>
                    <div style={commonStyles.signatureBlock}><div style={commonStyles.signatureLine}></div><p>HOD, CSE</p></div>
                    <div style={commonStyles.signatureBlock}><div style={commonStyles.signatureLine}></div><p>DEAN, CEG</p></div>
                    <div style={commonStyles.signatureBlock}><div style={commonStyles.signatureLine}></div><p>ADDITIONAL REGISTRAR</p></div>
                    <div style={commonStyles.signatureBlock}><div style={commonStyles.signatureLine}></div><p>REGISTRAR</p></div>
                </div>
                <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                    {hodApprovalStatus === 'approved' ? (
                        <p style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'green' }}>Approved</p>
                    ) : (
                        <p style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>Approved / Not Approved</p>
                    )}
                    <p style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{approvingAuthority.toUpperCase()}</p>
                </div>
            </div>
        );
    };

    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Convener Committee Approval (Step 2)</h1>
            {status && (
                <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>
                    {status}
                </div>
            )}
            <div style={commonStyles.formSection}>
                <h2 className="text-xl font-semibold text-blue-300 mb-4">Approval Details</h2>
                
                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Vendor Name</label>
                    <input type="text" name="vendor" value={formData.vendor} onChange={handleChange} style={commonStyles.input} />
                </div>
                
                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Head of Account</label>
                    <input type="text" name="headOfAccount" value={formData.headOfAccount} onChange={handleChange} style={commonStyles.input} />
                </div>

                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>GST Percentage (%):</label>
                    <input 
                        type="number" 
                        name="gstPercent" 
                        value={gstPercent} 
                        onChange={handleGstPercentChange} 
                        style={commonStyles.input} 
                        min="0"
                        step="1"
                    />
                </div>

                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Approving Authority:</label>
                    <select
                        value={approvingAuthority}
                        onChange={(e) => setApprovingAuthority(e.target.value)}
                        style={commonStyles.input}
                    >
                        <option value="Vice Chancellor">Vice Chancellor</option>
                        <option value="Convener Committee">Convener Committee</option>
                    </select>
                </div>

                <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Item Details & Cost Estimate</h3>
                <table style={commonStyles.table}>
                    <thead>
                        <tr>
                            <th style={commonStyles.tableHeader}>Item Description</th>
                            <th style={commonStyles.tableHeader}>Location</th>
                            <th style={commonStyles.tableHeader}>Basic Price `</th>
                            <th style={commonStyles.tableHeader}>Quantity in Nos.</th>
                            <th style={commonStyles.tableHeader}>Total Basic Price `</th>
                            <th style={commonStyles.tableHeader}>GST Value Rs.</th>
                            <th style={commonStyles.tableHeader}>Total Amount Rs.</th>
                        </tr>
                    </thead>
                    <tbody>
                        {formData.itemDetails.map((item, index) => (
                            <tr key={index}>
                                <td style={commonStyles.tableCell}><input type="text" name="description" value={item.description} onChange={(e) => handleItemChange(index, e)} style={{ ...commonStyles.input, border: 'none', backgroundColor: 'transparent' }} /></td>
                                <td style={commonStyles.tableCell}><input type="text" name="location" value={item.location} onChange={(e) => handleItemChange(index, e)} style={{ ...commonStyles.input, border: 'none', backgroundColor: 'transparent' }} /></td>
                                <td style={commonStyles.tableCell}><input type="number" name="basicPrice" value={item.basicPrice} onChange={(e) => handleItemChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
                                <td style={commonStyles.tableCell}><input type="number" name="quantity" value={item.quantity} onChange={(e) => handleItemChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
                                <td style={commonStyles.tableCell}><input type="number" name="totalBasicPrice" value={item.totalBasicPrice} readOnly style={{ ...commonStyles.input, border: 'none', ...commonStyles.readOnlyInput }} /></td>
                                <td style={commonStyles.tableCell}><input type="number" name="gst" value={item.gst} readOnly style={{ ...commonStyles.input, border: 'none', ...commonStyles.readOnlyInput }} /></td>
                                <td style={commonStyles.tableCell}><input type="number" name="totalAmount" value={item.totalAmount} readOnly style={{ ...commonStyles.input, border: 'none', ...commonStyles.readOnlyInput }} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button onClick={() => generatePdf(`${formData.purchaseId}-convener-approval.pdf`)} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Generate PDF</button>
                <button onClick={() => handleSave(false)} disabled={isLoading} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}>Save Draft</button>
                <button
                    onClick={handleSubmitToHOD}
                    disabled={isLoading || isSubmittedToHOD}
                    style={{
                        ...commonStyles.button,
                        ...commonStyles.primaryButton,
                        ...(isLoading || isSubmittedToHOD ? commonStyles.buttonDisabled : {}),
                    }}
                >
                    {isSubmittedToHOD ? 'Request Submitted to HOD' : 'Submit to HOD'}
                </button>
                <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}) }}>
                    {isCompleted ? 'Step 2 Completed' : 'Complete Step 2'}
                </button>
                <button onClick={onNextStep} disabled={!isCompleted || hodApprovalStatus !== 'approved'} style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(!isCompleted || hodApprovalStatus !== 'approved' ? commonStyles.buttonDisabled : {}) }}>
                    Proceed to Next Step
                </button>
            </div>
            <h2 className="text-2xl font-bold mt-10 mb-4 text-center text-blue-400">PDF Preview</h2>
            <div style={commonStyles.previewSection}>
                <div id="pdf-preview-content">
                    {generatePreviewContent()}
                </div>
            </div>
        </div>
    );
}

export default AfConvenerApproval;