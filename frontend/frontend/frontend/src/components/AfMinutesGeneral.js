import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import logo from './anna_university_logo.png'; // Make sure this path is correct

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
    readOnlyText: {
        padding: '0.75rem',
        borderRadius: '0.5rem',
        backgroundColor: '#2A405A',
        color: '#E0E1DD',
        fontSize: '1rem',
        wordWrap: 'break-word',
        marginBottom: '1.5rem',
        display: 'block'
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
        border: '1px solid #ccc',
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
    if (typeof num !== 'number') return '';
    const a = ['', 'one ', 'two ', 'three ', 'four ', 'five ', 'six ', 'seven ', 'eight ', 'nine ', 'ten ', 'eleven ', 'twelve ', 'thirteen ', 'fourteen ', 'fifteen ', 'sixteen ', 'seventeen ', 'eighteen ', 'nineteen '];
    const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    
    const numToStr = (n, s) => {
        let str = '';
        if (n > 19) {
            str += b[Math.floor(n / 10)] + a[n % 10];
        } else {
            str += a[n];
        }
        if (n) {
            str += s;
        }
        return str;
    };

    let result = '';
    result += numToStr(Math.floor(num / 10000000) % 100, 'crore ');
    result += numToStr(Math.floor(num / 100000) % 100, 'lakh ');
    result += numToStr(Math.floor(num / 1000) % 100, 'thousand ');
    result += numToStr(Math.floor(num / 100) % 10, 'hundred ');

    if (num > 100 && num % 100 > 0) {
        result += 'and ';
    }
    result += numToStr(num % 100, '');

    return result.trim().replace(/\s\s+/g, ' ') + ' only';
};


const defaultPurchaseCommitteeMembers = [
    { name: 'Dr. P. Ganesh Kumar', designation: 'Associate Professor, Dept. of CSE' },
    { name: 'Dr. D. Ganesh', designation: 'Professor, Dept. of Mechanical Engg' },
    { name: 'Dr. S. Valli', designation: 'Prof. & Head, Dept. of CSE' },
    { name: 'Th. C. K. Venkatesan', designation: 'Assistant Registrar' },
];

function AfMinutesGeneralForm({ purchaseId, onNextStep, onPreviousStep }) {
    const [formData, setFormData] = useState({
        purchaseId: purchaseId || 'default_id',
        date: '',
        time: '',
        attendees: [],
        subject: '',
        reference: '',
        quotationsReceived: 0,
        firmsQuoted: 0,
        lowestQuotation: { firmName: '', totalCost: 0, vendorAddress: '' },
        negotiatedQuotation: {
            firmName: '',
            totalCost: 0,
            items: [],
            buybackItems: [],
        },
        recommendationText: '',
        headOfAccount: '',
        isBuyback: false,
        status: 'draft',
        itemDescription: '',
        quantity: 0,
        quotationDueDate: '',
    });

    const [isLoading, setIsLoading] = useState(true);
    const [status, setStatus] = useState('Loading content...');
    const [messageType, setMessageType] = useState('info');
    const [isCompleted, setIsCompleted] = useState(false);

    useEffect(() => {
        if (!purchaseId) {
            setStatus('Error: No Purchase ID found. Cannot load data for Step 6.');
            setMessageType('error');
            setIsLoading(false);
            return;
        }

        const loadData = async () => {
            try {
                const existingDataResponse = await fetch(`http://localhost:5000/api/afminutesgeneral/${purchaseId}`);
                const existingData = existingDataResponse.ok ? await existingDataResponse.json() : {};

                const [
                    purchaseData,
                    dataStep1,
                    dataStep2,
                    dataStep3,
                    dataStep4,
                    dataStep5,
                ] = await Promise.all([
                    fetch(`http://localhost:5000/api/purchases/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afminutesmeeting/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afconvenerapproval/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afenquiryform/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afcomparativestatement/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afmeetingintimation/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                ]);

                const lowestCostVendor = dataStep4.vendorsQuotes?.sort((a, b) => a.netValue - b.netValue)[0];
                const itemDescriptionText = dataStep4.itemsForComparison?.map(item => `${item.description} ${item.quantity} Nos.`).join(', ') || '';
                
                const dynamicSubject = `DCSE - Purchase of ${dataStep1.itemsToReplace?.[0]?.itemDescription || '[Item Name]'} ${dataStep1.itemsToReplace?.[0]?.quantity || ''} - Approval - Request - Reg.`;

                const combinedData = {
                    ...formData,
                    ...existingData,
                    purchaseId: purchaseId,
                    date: existingData.date || dataStep5.meetingDate || getFormattedDate(),
                    time: existingData.time || dataStep5.meetingTime || '11:00',
                    attendees: existingData.attendees?.length > 0 ? existingData.attendees : dataStep5.attendees || defaultPurchaseCommitteeMembers.map(m => ({ name: m.name, designation: m.designation })),
                    subject: existingData.subject || dynamicSubject,
                    reference: existingData.reference || `Comparative statement approval dated ${getDisplayDate(dataStep1.meetingDate || getFormattedDate())}`,
                    quotationsReceived: existingData.quotationsReceived || dataStep4.vendorsQuotes?.length || 0,
                    firmsQuoted: existingData.firmsQuoted || dataStep3.vendorsForEnquiry?.length || 0,
                    lowestQuotation: existingData.lowestQuotation || {
                        firmName: lowestCostVendor?.name || '',
                        totalCost: lowestCostVendor?.netValue || 0,
                        vendorAddress: lowestCostVendor?.address || ''
                    },
                    negotiatedQuotation: existingData.negotiatedQuotation || {
                        firmName: lowestCostVendor?.name || '',
                        totalCost: lowestCostVendor?.netValue || 0,
                        items: dataStep4.itemsForComparison?.map(item => ({
                            itemName: item.description,
                            quantity: item.quantity,
                            basicPrice: lowestCostVendor?.quotedItems.find(qi => qi.itemDescription === item.description)?.ratePerUnit || 0,
                            tax: 28,
                            totalCost: lowestCostVendor?.quotedItems.find(qi => qi.itemDescription === item.description)?.total || 0,
                        })) || [],
                        buybackItems: [],
                    },
                    recommendationText: existingData.recommendationText || (
                        lowestCostVendor
                            ? `The Committee members deliberated on the quotations received. The quotation of M/s. ${lowestCostVendor.name}, ${lowestCostVendor.address} was considered to be acceptable.`
                            : `The Committee members deliberated on the quotations received. No specific recommendation at this time.`
                    ),
                    headOfAccount: existingData.headOfAccount || '4.2.25. DCSE – (xxv). Computer/Equipment Maintenance',
                    isBuyback: dataStep1.isBuyBack || false,
                    status: existingData.status || 'draft',
                    itemDescription: existingData.itemDescription || itemDescriptionText || '',
                    quantity: existingData.quantity || dataStep4.itemsForComparison?.reduce((sum, item) => sum + (parseInt(item.quantity) || 0), 0),
                    quotationDueDate: dataStep3.quotationDueDate || '',
                };

                setFormData(combinedData);
                setIsCompleted(existingData.isCompleted || false);

                if (existingDataResponse.ok) {
                    setStatus('Existing draft loaded successfully.');
                    setMessageType('success');
                } else {
                    setStatus('No existing draft found. Data from previous steps loaded.');
                    setMessageType('warning');
                }
            } catch (error) {
                console.error('Error loading data for Minutes of Meeting:', error);
                setStatus('Failed to load data: ' + error.message);
                setMessageType('error');
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, [purchaseId]);

    const handleSave = async (isFinal = false) => {
        setIsLoading(true);
        setStatus("");
        setMessageType("");
        try {
            if (!purchaseId) throw new Error("Missing purchaseId");
            const url = `http://localhost:5000/api/afminutesgeneral/${purchaseId}`;

            const payload = {
                purchaseId: formData.purchaseId,
                minutesDate: formData.date,
                meetingTimeFromPrevStep: formData.time,
                meetingLocationFromPrevStep: 'Department of Computer Science and Engineering, Anna University, Chennai - 600 025',
                committeeMembers: formData.attendees.map(a => ({ name: a.name, designation: a.designation })),
                refTechnicalMeetingDate: formData.reference,
                firmsComparedCount: formData.firmsQuoted,
                itemsDiscussed: formData.negotiatedQuotation.items.map(item => ({ itemDescription: item.itemName, quantity: item.quantity })),
                recommendedVendorName: formData.negotiatedQuotation.firmName,
                recommendedVendorAddress: 'No.32, Cart Track Road, Ekkaduthangal, Chennai 600 032',
                recommendedAmount: formData.negotiatedQuotation.totalCost,
                budgetAllotted: formData.budgetAllotted,
                amountIncurred: formData.amountIncurred,
                balanceAmount: formData.balanceAmount,
                headOfAccount: formData.headOfAccount,
                subject: formData.subject,
                isCompleted: isFinal,
            };
            
            const res = await fetch(url, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const errorData = await res.json();
                console.error("Server error response:", errorData);
                throw new Error(errorData.message || "Failed to save");
            }
            
            setIsCompleted(isFinal);
            setStatus(isFinal ? "Completed successfully" : "Draft saved");
            setMessageType("success");
            
            if (isFinal) {
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ currentStep: 6 }),
                });
            }
        } catch (e) {
            console.error("Error saving data:", e);
            setStatus(`Error: ${e.message}`);
            setMessageType("error");
        } finally {
            setIsLoading(false);
        }
    };
    
    // --- REFACTORED PDF GENERATION FUNCTION ---
    const generatePDF = () => {
        setStatus('Generating PDF...');
        setMessageType('warning');
        const input = document.getElementById('pdf-preview-content');
        if (!input) {
            console.error("PDF content element not found.");
            setStatus('PDF preview element is missing from the page.');
            setMessageType('error');
            return;
        }

        html2canvas(input, {
            scale: 2, // Use a higher scale for better image quality
            useCORS: true,
        }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            const canvasAspectRatio = canvasWidth / canvasHeight;
            const pdfAspectRatio = pdfWidth / pdfHeight;

            let finalWidth, finalHeight;

            if (canvasAspectRatio > pdfAspectRatio) {
                finalWidth = pdfWidth;
                finalHeight = pdfWidth / canvasAspectRatio;
            } else {
                finalHeight = pdfHeight;
                finalWidth = pdfHeight * canvasAspectRatio;
            }

            const x = (pdfWidth - finalWidth) / 2;
            const y = (pdfHeight - finalHeight) / 2;

            pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight);
            pdf.save(`Minutes_${formData.purchaseId}.pdf`);
            setStatus('PDF downloaded successfully!');
            setMessageType('success');
        }).catch(error => {
            console.error('Failed to generate PDF with html2canvas:', error);
            setStatus('Failed to generate PDF. Check console for details.');
            setMessageType('error');
        });
    };

    const renderPdfContent = () => {
        const items = formData.negotiatedQuotation.items || [];
        const itemDescriptionText = items
            .map(item => `${item.itemName} ${item.quantity} Nos.`)
            .join(', ');

        const lowestCostVendorName = formData.lowestQuotation?.firmName || '';
        const lowestVendorAddress = formData.lowestQuotation?.vendorAddress || '';
        const lowestTotalCost = formData.lowestQuotation?.totalCost || 0;
        const quotationDueDate = getDisplayDate(formData.quotationDueDate);

        const dynamicSubject = `DCSE - Purchase of ${formData.itemDescription} - Approval - Request - Reg.`;

        return (
            <div id="pdf-preview-content" style={{ padding: '20mm', fontFamily: 'Times New Roman, serif', color: 'black', backgroundColor: 'white' }}>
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
                
                <div style={{ marginBottom: '20px' }}>
                    <p style={{ fontSize: '1rem', fontWeight: 'bold', textDecoration: 'underline' }}>MINUTES OF THE PURCHASE COMMITTEE MEETING HELD ON {getDisplayDate(formData.date)} AT {formData.time} AT THE DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING</p>
                    <p style={{ fontSize: '1rem', fontWeight: 'bold' }}>Sub: {dynamicSubject}</p>
                    <p style={{ fontSize: '1rem', fontWeight: 'bold' }}>Ref: {formData.reference}</p>
                </div>
                
                <p style={{ textIndent: '1rem', marginBottom: '10px' }}>
                    The Department of Computer Science and Engineering intends to purchase {itemDescriptionText}.
                </p>
                <p style={{ textIndent: '1rem', marginBottom: '10px' }}>
                    Purchase enquiries were sent to Fifteen Companies dealing with {formData.subject}. {formData.quotationsReceived} quotations were received for the supply of above items. {formData.quotationsReceived} were received within the due date. Approval was sought from the Registrar for quotes received on {quotationDueDate}. Based on Finance officer and Internal Audit submission to the Registrar Quote received and the quote dispatched has been accepted for preparing comparative statement. The Quote Dispatched on {quotationDueDate} is not considered for comparative Statement. All the {formData.quotationsReceived} received were found to be in order. {lowestCostVendorName} {lowestVendorAddress} has quoted the lowest total cost as per the details given below.
                </p>

                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '16px', fontSize: '0.9rem', border: '1px solid black' }}>
                    <thead>
                        <tr>
                            <th style={{ border: '1px solid black', padding: '8px' }}>Sl.No</th>
                            <th style={{ border: '1px solid black', padding: '8px' }}>Item Description</th>
                            <th style={{ border: '1px solid black', padding: '8px' }}>Quantity</th>
                            <th style={{ border: '1px solid black', padding: '8px' }}>Basic Price ₹</th>
                            <th style={{ border: '1px solid black', padding: '8px' }}>Amount ₹</th>
                            <th style={{ border: '1px solid black', padding: '8px' }}>GST Amount ₹</th>
                            <th style={{ border: '1px solid black', padding: '8px' }}>Total Cost ₹</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, idx) => (
                            <tr key={idx}>
                                <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{idx + 1}</td>
                                <td style={{ border: '1px solid black', padding: '8px' }}>{item.itemName}</td>
                                <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{item.quantity} Nos</td>
                                <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{(parseFloat(item.basicPrice) || 0).toLocaleString('en-IN')}/-</td>
                                <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{((parseFloat(item.basicPrice) || 0) * (parseInt(item.quantity) || 0)).toLocaleString('en-IN')}/-</td>
                                <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{(parseFloat(item.tax) || 0).toLocaleString('en-IN')}/-</td>
                                <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{(parseFloat(item.totalCost) || 0).toLocaleString('en-IN')}/-</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div style={{ textAlign: 'right', fontWeight: 'bold' }}>
                    Grand Total: {lowestTotalCost.toLocaleString('en-IN')}/-
                </div>

                <p style={{ textIndent: '1rem', marginTop: '20px' }}>
                    The Vice-Chancellor’s approval has also been obtained for the decision made by the HOD based on the Finance Officer and Internal audit submission.
                </p>

                <p style={{ textIndent: '1rem', marginBottom: '10px' }}>The price after negotiation is as mentioned below:</p>

                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '16px', fontSize: '0.9rem', border: '1px solid black' }}>
                    <thead>
                        <tr>
                            <th style={{ border: '1px solid black', padding: '8px' }}>Sl.No</th>
                            <th style={{ border: '1px solid black', padding: '8px' }}>Item Description</th>
                            <th style={{ border: '1px solid black', padding: '8px' }}>Quantity</th>
                            <th style={{ border: '1px solid black', padding: '8px' }}>Basic Price ₹</th>
                            <th style={{ border: '1px solid black', padding: '8px' }}>Amount ₹</th>
                            <th style={{ border: '1px solid black', padding: '8px' }}>GST Amount ₹</th>
                            <th style={{ border: '1px solid black', padding: '8px' }}>Total Cost ₹</th>
                        </tr>
                    </thead>
                    <tbody>
                        {formData.negotiatedQuotation?.items?.map((item, idx) => (
                            <tr key={idx}>
                                <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{idx + 1}</td>
                                <td style={{ border: '1px solid black', padding: '8px' }}>{item.itemName}</td>
                                <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{item.quantity} Nos</td>
                                <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{(parseFloat(item.basicPrice) || 0).toLocaleString('en-IN')}/-</td>
                                <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{((parseFloat(item.basicPrice) || 0) * (parseInt(item.quantity) || 0)).toLocaleString('en-IN')}/-</td>
                                <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{(parseFloat(item.tax) || 0).toLocaleString('en-IN')}/-</td>
                                <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{(parseFloat(item.totalCost) || 0).toLocaleString('en-IN')}/-</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div style={{ textAlign: 'right', fontWeight: 'bold' }}>
                    Grand Total: {formData.negotiatedQuotation.totalCost.toLocaleString('en-IN')}/-
                </div>

                <p style={{ textIndent: '1rem', marginBottom: '10px' }}>
                    The purchase committee recommends to place order with {formData.negotiatedQuotation.firmName} for the purchase of the above items.
                </p>
                <p style={{ textIndent: '1rem', marginBottom: '10px' }}>
                    The expenditure involved in this purchase is Rs. {formData.negotiatedQuotation.totalCost.toLocaleString('en-IN')} inclusive of GST, delivery and all other charges.
                </p>
                <p style={{ textIndent: '1rem', marginBottom: '10px' }}>
                    The expenditure relating to the above would be booked under the Head of Account "{formData.headOfAccount}".
                </p>

                <div style={{ marginTop: '40px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                    {formData.attendees.map((attendee, index) => (
                        <div key={index} style={{ textAlign: 'center' }}>
                            <div style={{ borderBottom: '1px solid black', paddingBottom: '5px', marginBottom: '5px', height: '30px' }}></div>
                            <div style={{ fontWeight: 'bold' }}>{attendee.name.trim()}</div>
                            <div>{attendee.designation}</div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const handleNegotiationChange = (key, value) => {
        setFormData(prev => {
            const updatedNegotiation = { ...prev.negotiatedQuotation, [key]: value };
            return { ...prev, negotiatedQuotation: updatedNegotiation };
        });
    };

    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Minutes of Meeting (Step 6)</h1>
            {status && (
                <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>{status}</div>
            )}
            
            <div style={commonStyles.formSection}>
                <h2 className="text-xl font-semibold text-blue-300 mb-4">Minutes Details</h2>
                {isLoading ? (
                    <p>Loading form data...</p>
                ) : (
                    <>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Reference</label>
                            <input type="text" name="reference" value={formData.reference} onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Firms Quoted</label>
                            <input type="number" name="firmsQuoted" value={formData.firmsQuoted} onChange={(e) => setFormData(prev => ({ ...prev, firmsQuoted: e.target.value }))} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Quotations Received</label>
                            <input type="number" name="quotationsReceived" value={formData.quotationsReceived} onChange={(e) => setFormData(prev => ({ ...prev, quotationsReceived: e.target.value }))} style={commonStyles.input} />
                        </div>
                        <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Negotiated Quotation</h3>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Total Cost (after negotiation)</label>
                            <input type="number" name="totalCost" value={formData.negotiatedQuotation.totalCost} onChange={(e) => handleNegotiationChange('totalCost', parseFloat(e.target.value) || 0)} style={commonStyles.input} />
                        </div>
                    </>
                )}
            </div>

            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous</button>
                <button onClick={() => handleSave(false)} disabled={isLoading} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}>Save Draft</button>
                <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}) }}>Complete</button>
                <button onClick={onNextStep} disabled={!isCompleted} style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(!isCompleted ? commonStyles.buttonDisabled : {}) }}>Proceed to Next Step</button>
                <button onClick={generatePDF} style={{ ...commonStyles.button, ...commonStyles.primaryButton }}>Generate PDF</button>
            </div>

            <h2 style={{ ...commonStyles.header, marginTop: '2rem' }}>PDF Preview</h2>
            <div style={commonStyles.previewSection}>
                {renderPdfContent()}
            </div>
        </div>
    );
}

export default AfMinutesGeneralForm;