import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Common styles for the component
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
        width: 'calc(100% - 2px)',
        padding: '0',
        borderRadius: '0',
        border: 'none',
        backgroundColor: 'transparent',
        color: '#E0E1DD',
        fontSize: '0.9rem',
        textAlign: 'center',
        boxSizing: 'border-box',
        outline: 'none',
        boxShadow: 'none',
        WebkitAppearance: 'none',
        MozAppearance: 'none',
        appearance: 'none',
    },
    readOnlyInput: {
        backgroundColor: 'transparent',
        cursor: 'not-allowed',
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
        minHeight: '80px',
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
    primaryButton: { backgroundColor: '#3A8DFF', color: '#FFFFFF' },
    secondaryButton: { backgroundColor: '#415A77', color: '#E0E1DD' },
    successButton: { backgroundColor: '#28a745', color: '#FFFFFF' },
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
        padding: '15mm',
        width: '100%',
        maxWidth: '297mm',
        margin: '0 auto',
        boxSizing: 'border-box',
        // --- UPDATED: Add these 3 lines to center all content ---
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
    },
    previewTable: {
        width: 'auto',
        // --- UPDATED: Removed minWidth to allow the table to shrink and be centered ---
        // minWidth: '100%', 
        borderCollapse: 'collapse',
        marginTop: '1rem',
        marginBottom: '2rem',
        fontSize: '0.75rem',
    },
    previewTableTh: {
        border: '1px solid #000',
        padding: '6px 4px',
        backgroundColor: '#f2f2f2',
        textAlign: 'center',
        fontWeight: 'bold',
    },
    previewTableTd: {
        border: '1px solid #000',
        padding: '6px 4px',
        verticalAlign: 'top',
        textAlign: 'center',
        wordWrap: 'break-word',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        marginTop: '1rem',
        marginBottom: '1rem',
    },
    tableHeader: {
        border: '1px solid #415A77',
        padding: '8px',
        backgroundColor: '#2A405A',
        color: '#E0E1DD',
        textAlign: 'center',
    },
    tableCell: {
        border: '1px solid #415A77',
        padding: '4px',
        textAlign: 'center',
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
    success: { backgroundColor: '#28a745', color: '#fff' },
    error: { backgroundColor: '#dc3545', color: '#fff' },
    warning: { backgroundColor: '#ffc107', color: '#343a40' },
};

function AfComparativeStatementForm({ purchaseId, onNextStep, onPreviousStep }) {
    // STATE
    const [formData, setFormData] = useState({
        purchaseId: purchaseId || '',
        subject: '',
        itemsForComparison: [],
        vendorsQuotes: [],
        overallBuyBackValue: 0,
        recommendationText: "",
        isCompleted: false,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('');
    const [messageType, setMessageType] = useState('');
    const [isCompleted, setIsCompleted] = useState(false);
    const [vendorsForPdf, setVendorsForPdf] = useState(null);

    // DATA LOADING (`useEffect`)
    useEffect(() => {
        if (!purchaseId) return;

        const loadData = async () => {
            try {
                const responseStep1 = await fetch(`http://localhost:5000/api/afminutesmeeting/${purchaseId}`);
                const dataStep1 = responseStep1.ok ? await responseStep1.json() : {};

                const responseStep3 = await fetch(`http://localhost:5000/api/afenquiryform/${purchaseId}`);
                const dataStep3 = responseStep3.ok ? await responseStep3.json() : {};

                const responseStep4 = await fetch(`http://localhost:5000/api/afcomparativestatement/${purchaseId}`);
                const dataStep4 = responseStep4.ok ? await responseStep4.json() : {};

                setFormData(prevData => {
                    const fetchedSubject = dataStep1.subject || '[Item Name]';
                    const fetchedItems = (dataStep3.itemsForQuotation?.length > 0)
                        ? dataStep3.itemsForQuotation.map(item => ({
                            description: item.description,
                            quantity: item.quantity,
                        }))
                        : [];

                    const initialVendorsQuotes = (dataStep4.vendorsQuotes?.length > 0)
                        ? dataStep4.vendorsQuotes.map(vendor => ({
                            ...vendor,
                            quotedItems: vendor.quotedItems.map(qi => ({
                                ...qi,
                                ratePerUnit: parseFloat(qi.ratePerUnit) || 0,
                                amount: parseFloat(qi.amount) || 0,
                                gstPercentage: parseFloat(qi.gstPercentage) || 0,
                                gstAmount: parseFloat(qi.gstAmount) || 0,
                                total: parseFloat(qi.total) || 0,
                                make: qi.make || '',
                                warranty: qi.warranty || '',
                                paymentTerms: qi.paymentTerms || '',
                                deliveryPeriod: qi.deliveryPeriod || '',
                                validity: qi.validity || '',
                                gstNo: qi.gstNo || '',
                                levels: qi.levels || '',
                            })),
                            totalA: parseFloat(vendor.totalA) || 0,
                            totalB: parseFloat(vendor.totalB) || 0,
                            netValue: parseFloat(vendor.netValue) || 0,
                        }))
                        : (dataStep3.vendorsForEnquiry?.length > 0
                            ? dataStep3.vendorsForEnquiry.map(vendor => ({
                                slNo: vendor.slNo, name: vendor.name, address: vendor.address,
                                quotedItems: fetchedItems.map(item => ({
                                    itemDescription: item.description, ratePerUnit: 0, amount: 0, gstPercentage: 0,
                                    gstAmount: 0, total: 0, make: '', warranty: '', paymentTerms: '',
                                    deliveryPeriod: '', validity: '', gstNo: '', levels: '',
                                })),
                                totalA: 0, totalB: 0, netValue: 0,
                            }))
                            : []);

                    const fetchedBuyBackValue = dataStep4.overallBuyBackValue !== undefined ? dataStep4.overallBuyBackValue : 0;
                    
                    const lowestVendor = initialVendorsQuotes.reduce((min, v) => (min === null || (parseFloat(v.netValue) || Infinity) < (parseFloat(min?.netValue) || Infinity)) ? v : min, null);

                    const generatedRecommendation = lowestVendor
                        ? `Recommendation: Enquiries were sent and quotations were received. Among the firms ${lowestVendor.name} ${lowestVendor.address}, have quoted the lowest.`
                        : "Recommendation: Enquiries were sent and quotations were received. Among the firms [Lowest Vendor Name and Address], have quoted the lowest.";

                    return {
                        ...prevData, purchaseId: purchaseId, subject: fetchedSubject,
                        itemsForComparison: fetchedItems, vendorsQuotes: initialVendorsQuotes,
                        overallBuyBackValue: fetchedBuyBackValue,
                        recommendationText: dataStep4.recommendationText || generatedRecommendation,
                    };
                });
                setIsCompleted(dataStep4.isCompleted || false);

                if (dataStep4.purchaseId) {
                    setStatus('Existing draft for Step 4 loaded successfully.');
                    setMessageType('success');
                } else {
                    setStatus('No existing draft found for Step 4. Data from previous steps loaded.');
                    setMessageType('warning');
                }
            } catch (error) {
                console.error('Error loading data for Comparative Statement:', error);
                setStatus('Could not load existing data. ' + error.message);
                setMessageType('error');
                setIsCompleted(false);
            }
        };
        loadData();
    }, [purchaseId]);

    // PDF GENERATION FUNCTION (with size optimizations)
    const generatePdf = async (fileName) => {
        const captureArea = document.getElementById('pdf-capture-area');
        if (!captureArea) {
            console.error('Element not found: pdf-capture-area');
            return;
        }
        if (formData.vendorsQuotes.length === 0) {
            setStatus('No vendors to generate PDF for.');
            setMessageType('error');
            return;
        }

        setIsLoading(true);
        setStatus('Generating PDF... Please wait.');
        setMessageType('warning');

        const pdf = new jsPDF({
            orientation: 'l',
            unit: 'mm',
            format: 'a4',
            compress: true,
        });

        const allVendors = formData.vendorsQuotes;

        for (let i = 0; i < allVendors.length; i++) {
            const vendor = allVendors[i];
            setStatus(`Processing page ${i + 1} of ${allVendors.length} for ${vendor.name}...`);
            
            setVendorsForPdf([vendor]);
            
            await new Promise(resolve => setTimeout(resolve, 300));

            try {
                const canvas = await html2canvas(captureArea, { 
                    scale: 1,
                    useCORS: true, 
                    scrollY: -window.scrollY 
                });

                const imgData = canvas.toDataURL('image/jpeg', 0.8);

                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = pdf.internal.pageSize.getHeight();
                const imgWidth = pdfWidth;
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                
                if (i > 0) {
                    pdf.addPage();
                }
                
                pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);

            } catch (error) {
                console.error(`Failed to generate PDF page for ${vendor.name}:`, error);
                setStatus(`Error on page for ${vendor.name}.`);
                setMessageType('error');
            }
        }

        pdf.save(fileName);
        
        setVendorsForPdf(null);
        setIsLoading(false);
        setStatus('PDF generated successfully!');
        setMessageType('success');
    };

    // EVENT HANDLERS
    const handleVendorQuoteChange = (vendorIndex, itemDescription, fieldName, value) => {
        setFormData(prevData => {
            const newVendorsQuotes = [...prevData.vendorsQuotes];
            const vendor = { ...newVendorsQuotes[vendorIndex] };

            const newQuotedItems = vendor.quotedItems.map(item => {
                if (item.itemDescription === itemDescription) {
                    const updatedItem = { ...item, [fieldName]: parseFloat(value) || value };
                    const quantity = prevData.itemsForComparison.find(i => i.description === itemDescription)?.quantity || 0;

                    if (fieldName === 'ratePerUnit') {
                        updatedItem.amount = (parseFloat(value) || 0) * quantity;
                    } else if (fieldName === 'amount') {
                        updatedItem.amount = parseFloat(value) || 0;
                    }

                    updatedItem.gstAmount = (parseFloat(updatedItem.amount) * (parseFloat(updatedItem.gstPercentage) || 0)) / 100;
                    updatedItem.total = (parseFloat(updatedItem.amount) || 0) + (parseFloat(updatedItem.gstAmount) || 0);

                    return updatedItem;
                }
                return item;
            });
            vendor.quotedItems = newQuotedItems;

            vendor.totalA = vendor.quotedItems.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0);
            vendor.totalB = vendor.totalA - prevData.overallBuyBackValue;
            vendor.netValue = vendor.totalB;

            newVendorsQuotes[vendorIndex] = vendor;
            return { ...prevData, vendorsQuotes: newVendorsQuotes };
        });
    };

    const handleAddItem = () => {
        setFormData(prevData => {
            const newItem = { description: '', quantity: '' };
            const updatedItemsForComparison = [...prevData.itemsForComparison, newItem];
            const updatedVendorsQuotes = prevData.vendorsQuotes.map(vendor => ({
                ...vendor,
                quotedItems: [...vendor.quotedItems, {
                    itemDescription: '', ratePerUnit: 0, amount: 0, gstPercentage: 0,
                    gstAmount: 0, total: 0, make: '', warranty: '', paymentTerms: '',
                    deliveryPeriod: '', validity: '', gstNo: '', levels: '',
                }],
            }));
            return { ...prevData, itemsForComparison: updatedItemsForComparison, vendorsQuotes: updatedVendorsQuotes };
        });
    };

    const handleRemoveItem = (indexToRemove) => {
        setFormData(prevData => {
            const updatedItemsForComparison = prevData.itemsForComparison.filter((_, index) => index !== indexToRemove);
            const updatedVendorsQuotes = prevData.vendorsQuotes.map(vendor => ({
                ...vendor,
                quotedItems: vendor.quotedItems.filter((_, index) => index !== indexToRemove),
            }));
            return { ...prevData, itemsForComparison: updatedItemsForComparison, vendorsQuotes: updatedVendorsQuotes };
        });
    };

    const handleItemDetailsChange = (index, e) => {
        const { name, value } = e.target;
        setFormData(prevData => {
            const updatedItems = [...prevData.itemsForComparison];
            updatedItems[index] = { ...updatedItems[index], [name]: name === 'quantity' ? parseInt(value) || '' : value };

            const updatedVendors = prevData.vendorsQuotes.map(vendor => {
                const updatedQuotedItems = vendor.quotedItems.map((item, itemIndex) => {
                    if (itemIndex === index) {
                        const newQuantity = parseInt(updatedItems[index].quantity) || 0;
                        const newDescription = updatedItems[index].description;
                        const newAmount = (parseFloat(item.ratePerUnit) || 0) * newQuantity;
                        const newGstAmount = (newAmount * (parseFloat(item.gstPercentage) || 0)) / 100;
                        const newTotal = newAmount + newGstAmount;
                        return { ...item, itemDescription: newDescription, amount: newAmount, gstAmount: newGstAmount, total: newTotal };
                    }
                    return item;
                });
                const newTotalA = updatedQuotedItems.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0);
                const newTotalB = newTotalA - prevData.overallBuyBackValue;
                const newNetValue = newTotalB;
                return { ...vendor, quotedItems: updatedQuotedItems, totalA: newTotalA, totalB: newTotalB, netValue: newNetValue };
            });

            return { ...prevData, itemsForComparison: updatedItems, vendorsQuotes: updatedVendors };
        });
    };

    const handleSave = async (isCompleting = false) => {
        setIsLoading(true);
        setStatus('');
        setMessageType('');
        try {
            if (!formData.purchaseId) throw new Error('Purchase ID is required');
            if (formData.vendorsQuotes.length === 0) throw new Error('No vendor quotes to save.');
            if (!formData.subject) throw new Error('Subject is missing.');

            const url = `http://localhost:5000/api/afcomparativestatement/${formData.purchaseId}`;
            const payload = { ...formData, isCompleted: isCompleting };

            const response = await fetch(url, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!response.ok) throw new Error(await response.text());
            
            const responseData = await response.json();
            setIsCompleted(responseData.isCompleted || false);
            setStatus(isCompleting ? 'Step 4 completed and saved successfully!' : 'Draft saved successfully!');
            setMessageType('success');

            if (isCompleting && responseData.isCompleted) {
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ currentStep: 4 }),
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

    // HTML PREVIEW CONTENT
    const generateHtmlPreviewContent = (vendorsToDisplay) => {
        const vendors = vendorsToDisplay || formData.vendorsQuotes;
        const documentTitle = `COMPARATIVE STATEMENT FOR PURCHASE OF ${formData.subject || '[ITEM NAME]'} UNDER BUY BACK`;

        return (
            <div style={commonStyles.previewContent}>
                <p style={{ textAlign: 'center', margin: '0' }}>DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING</p>
                <p style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.2rem', margin: '0.5rem 0 1rem 0' }}>{documentTitle.toUpperCase()}</p>

                <table style={commonStyles.previewTable}>
                    <thead>
                        <tr>
                            <th style={{ ...commonStyles.previewTableTh }} rowSpan="2">Item Description</th>
                            <th style={{ ...commonStyles.previewTableTh }} rowSpan="2">Quantity</th>
                            {vendors.map((vendor, index) => (
                                <th style={{ ...commonStyles.previewTableTh }} colSpan="12" key={index}>{vendor.name}</th>
                            ))}
                        </tr>
                        <tr>
                            {vendors.map((_, index) => (
                                <React.Fragment key={index}>
                                    <th style={{ ...commonStyles.previewTableTh }}>Payment Terms</th>
                                    <th style={{ ...commonStyles.previewTableTh }}>Delivery Period</th>
                                    <th style={{ ...commonStyles.previewTableTh }}>Validity</th>
                                    <th style={{ ...commonStyles.previewTableTh }}>GST No.</th>
                                    <th style={{ ...commonStyles.previewTableTh }}>Levels</th>
                                    <th style={{ ...commonStyles.previewTableTh }}>Rate/Unit</th>
                                    <th style={{ ...commonStyles.previewTableTh }}>Amount</th>
                                    <th style={{ ...commonStyles.previewTableTh }}>GST %</th>
                                    <th style={{ ...commonStyles.previewTableTh }}>GST Amount</th>
                                    <th style={{ ...commonStyles.previewTableTh }}>Total</th>
                                    <th style={{ ...commonStyles.previewTableTh }}>Make</th>
                                    <th style={{ ...commonStyles.previewTableTh }}>Warranty</th>
                                </React.Fragment>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {formData.itemsForComparison.map((item, itemIndex) => (
                            <tr key={itemIndex}>
                                <td style={{ ...commonStyles.previewTableTd, textAlign: 'left' }}>{item.description}</td>
                                <td style={commonStyles.previewTableTd}>{item.quantity} Nos.</td>
                                {vendors.map((vendor, vendorIndex) => {
                                    const quotedItem = formData.vendorsQuotes.find(v => v.name === vendor.name)?.quotedItems.find(qi => qi.itemDescription === item.description);
                                    return (
                                        <React.Fragment key={`${itemIndex}-${vendorIndex}`}>
                                            <td style={commonStyles.previewTableTd}>{quotedItem?.paymentTerms || '-'}</td>
                                            <td style={commonStyles.previewTableTd}>{quotedItem?.deliveryPeriod || '-'}</td>
                                            <td style={commonStyles.previewTableTd}>{quotedItem?.validity || '-'}</td>
                                            <td style={commonStyles.previewTableTd}>{quotedItem?.gstNo || '-'}</td>
                                            <td style={commonStyles.previewTableTd}>{quotedItem?.levels || '-'}</td>
                                            <td style={commonStyles.previewTableTd}>{(parseFloat(quotedItem?.ratePerUnit) || 0).toLocaleString('en-IN')}</td>
                                            <td style={commonStyles.previewTableTd}>{(parseFloat(quotedItem?.amount) || 0).toLocaleString('en-IN')}</td>
                                            <td style={commonStyles.previewTableTd}>{(parseFloat(quotedItem?.gstPercentage) || 0).toFixed(2)}%</td>
                                            <td style={commonStyles.previewTableTd}>{(parseFloat(quotedItem?.gstAmount) || 0).toLocaleString('en-IN')}</td>
                                            <td style={commonStyles.previewTableTd}>{(parseFloat(quotedItem?.total) || 0).toLocaleString('en-IN')}</td>
                                            <td style={commonStyles.previewTableTd}>{quotedItem?.make || '-'}</td>
                                            <td style={commonStyles.previewTableTd}>{quotedItem?.warranty || '-'}</td>
                                        </React.Fragment>
                                    );
                                })}
                            </tr>
                        ))}
                        <tr>
                            <td style={{ ...commonStyles.previewTableTd, textAlign: 'right', fontWeight: 'bold' }} colSpan="2">Total (A)</td>
                            {vendors.map((vendor, index) => (
                                <td style={{ ...commonStyles.previewTableTd, fontWeight: 'bold' }} colSpan="12" key={index}>{(parseFloat(vendor.totalA) || 0).toLocaleString('en-IN')}</td>
                            ))}
                        </tr>
                        <tr>
                            <td style={{ ...commonStyles.previewTableTd, textAlign: 'right', fontWeight: 'bold' }} colSpan="2">Less: buy back value</td>
                             {vendors.map((_, index) => (
                                <td style={commonStyles.previewTableTd} colSpan="12" key={index}>(-) {(parseFloat(formData.overallBuyBackValue) || 0).toLocaleString('en-IN')}</td>
                            ))}
                        </tr>
                        <tr>
                            <td style={{ ...commonStyles.previewTableTd, textAlign: 'right', fontWeight: 'bold' }} colSpan="2">Total (B)</td>
                             {vendors.map((vendor, index) => (
                                <td style={commonStyles.previewTableTd} colSpan="12" key={index}>{(parseFloat(vendor.totalB) || 0).toLocaleString('en-IN')}</td>
                            ))}
                        </tr>
                        <tr>
                            <td style={{ ...commonStyles.previewTableTd, textAlign: 'right', fontWeight: 'bold' }} colSpan="2">Net Value</td>
                            {vendors.map((vendor, index) => (
                                <td style={commonStyles.previewTableTd} colSpan="12" key={index}>{(parseFloat(vendor.netValue) || 0).toLocaleString('en-IN')}</td>
                            ))}
                        </tr>
                    </tbody>
                </table>
                <p style={{ marginTop: '2rem', fontSize: '0.9rem' }}>{formData.recommendationText}</p>
                <div style={{ textAlign: 'right', marginTop: '4rem' }}>
                    <p style={{ fontWeight: 'bold', margin: '0' }}>HEAD OF THE DEPARTMENT</p>
                </div>
            </div>
        );
    };

    // MAIN JSX RETURN
    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Comparative Statement (Step 4)</h1>
            {status && <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>{status}</div>}
            
            {/* --- DATA ENTRY FORM --- */}
            <div style={commonStyles.formSection}>
                <h2 className="text-xl font-semibold text-blue-300 mb-4">Statement Details</h2>
                <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Item Details & Vendor Quotations</h3>
                <div style={{ overflowX: 'auto', border: '1px solid #415A77', borderRadius: '0.5rem' }}>
                    <table style={commonStyles.table}>
                        <thead>
                            <tr>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '120px' }} rowSpan="2">Item Description</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '50px' }} rowSpan="2">Quantity</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '50px' }} rowSpan="2">Action</th>
                                {formData.vendorsQuotes.map((vendor, index) => (
                                    <th style={{ ...commonStyles.tableHeader, minWidth: '800px' }} colSpan="12" key={index}>{vendor.name}</th>
                                ))}
                            </tr>
                            <tr>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '70px' }}>Payment Terms</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '70px' }}>Delivery Period</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '70px' }}>Validity</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '70px' }}>GST No.</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '60px' }}>Levels</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '70px' }}>Rate/Unit</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '70px' }}>Amount</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '50px' }}>GST %</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '70px' }}>GST Amount</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '70px' }}>Total</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '60px' }}>Make</th>
                                <th style={{ ...commonStyles.tableHeader, minWidth: '70px' }}>Warranty</th>
                            </tr>
                        </thead>
                        <tbody>
                             {formData.itemsForComparison.map((item, itemIndex) => (
                                <tr key={itemIndex}>
                                    <td style={{ ...commonStyles.tableCell, textAlign: 'left' }}>
                                        <input type="text" name="description" value={item.description} onChange={(e) => handleItemDetailsChange(itemIndex, e)} style={commonStyles.input} />
                                    </td>
                                    <td style={commonStyles.tableCell}>
                                        <input type="text" name="quantity" value={item.quantity} onChange={(e) => handleItemDetailsChange(itemIndex, e)} style={commonStyles.input} />
                                    </td>
                                    <td style={commonStyles.tableCell}>
                                        <button type="button" onClick={() => handleRemoveItem(itemIndex)} style={{ ...commonStyles.button, backgroundColor: '#dc3545', padding: '0.5rem 1rem' }}>Remove</button>
                                    </td>
                                    {formData.vendorsQuotes.map((vendor, vendorIndex) => {
                                        const quotedItem = vendor.quotedItems.find(qi => qi.itemDescription === item.description);
                                        return (
                                            <React.Fragment key={`${itemIndex}-${vendorIndex}`}>
                                                <td style={commonStyles.tableCell}><input type="text" value={quotedItem?.paymentTerms || ''} onChange={(e) => handleVendorQuoteChange(vendorIndex, item.description, 'paymentTerms', e.target.value)} style={commonStyles.input} /></td>
                                                <td style={commonStyles.tableCell}><input type="text" value={quotedItem?.deliveryPeriod || ''} onChange={(e) => handleVendorQuoteChange(vendorIndex, item.description, 'deliveryPeriod', e.target.value)} style={commonStyles.input} /></td>
                                                <td style={commonStyles.tableCell}><input type="text" value={quotedItem?.validity || ''} onChange={(e) => handleVendorQuoteChange(vendorIndex, item.description, 'validity', e.target.value)} style={commonStyles.input} /></td>
                                                <td style={commonStyles.tableCell}><input type="text" value={quotedItem?.gstNo || ''} onChange={(e) => handleVendorQuoteChange(vendorIndex, item.description, 'gstNo', e.target.value)} style={commonStyles.input} /></td>
                                                <td style={commonStyles.tableCell}><input type="text" value={quotedItem?.levels || ''} onChange={(e) => handleVendorQuoteChange(vendorIndex, item.description, 'levels', e.target.value)} style={commonStyles.input} /></td>
                                                <td style={commonStyles.tableCell}><input type="number" value={quotedItem?.ratePerUnit || ''} onChange={(e) => handleVendorQuoteChange(vendorIndex, item.description, 'ratePerUnit', e.target.value)} style={commonStyles.input} /></td>
                                                <td style={commonStyles.tableCell}><input type="number" value={quotedItem?.amount || ''} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} /></td>
                                                <td style={commonStyles.tableCell}><input type="number" value={quotedItem?.gstPercentage || ''} onChange={(e) => handleVendorQuoteChange(vendorIndex, item.description, 'gstPercentage', e.target.value)} style={commonStyles.input} /></td>
                                                <td style={commonStyles.tableCell}><input type="number" value={quotedItem?.gstAmount || ''} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} /></td>
                                                <td style={commonStyles.tableCell}><input type="number" value={quotedItem?.total || ''} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} /></td>
                                                <td style={commonStyles.tableCell}><input type="text" value={quotedItem?.make || ''} onChange={(e) => handleVendorQuoteChange(vendorIndex, item.description, 'make', e.target.value)} style={commonStyles.input} /></td>
                                                <td style={commonStyles.tableCell}><input type="text" value={quotedItem?.warranty || ''} onChange={(e) => handleVendorQuoteChange(vendorIndex, item.description, 'warranty', e.target.value)} style={commonStyles.input} /></td>
                                            </React.Fragment>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <button type="button" onClick={handleAddItem} style={{ ...commonStyles.secondaryButton, padding: '0.5rem 1rem', marginTop: '1rem' }}>Add Item</button>
                 <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Overall Buy-Back Value</label>
                    <input type="number" value={formData.overallBuyBackValue} onChange={(e) => {
                        const value = parseFloat(e.target.value) || 0;
                        setFormData(prevData => {
                            const updatedVendorsQuotes = prevData.vendorsQuotes.map(vendor => ({ ...vendor, totalB: vendor.totalA - value, netValue: vendor.totalA - value }));
                            return { ...prevData, overallBuyBackValue: value, vendorsQuotes: updatedVendorsQuotes };
                        });
                    }} style={commonStyles.input} />
                </div>
                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Recommendation Text</label>
                    <textarea name="recommendationText" value={formData.recommendationText} onChange={(e) => setFormData(prev => ({ ...prev, recommendationText: e.target.value }))} style={commonStyles.textarea}></textarea>
                </div>
            </div>

            {/* --- BUTTONS --- */}
            <div style={commonStyles.buttonContainer}>
                 <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button onClick={() => generatePdf(`${formData.purchaseId}-comparative-statement.pdf`)} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }} disabled={isLoading}>
                    {isLoading ? 'Generating...' : 'Generate PDF'}
                </button>
                <button onClick={() => handleSave(false)} disabled={isLoading} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}>Save Draft</button>
                <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}) }}>
                    {isCompleted ? 'Step 4 Completed' : 'Complete Step 4'}
                </button>
                <button onClick={onNextStep} disabled={!isCompleted} style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(!isCompleted ? commonStyles.buttonDisabled : {}) }}>
                    Proceed to Next Step
                </button>
            </div>

            {/* --- PDF PREVIEW --- */}
            <h2 className="text-2xl font-bold mt-10 mb-4 text-center text-blue-400">PDF Preview</h2>
            <div style={commonStyles.previewSection}>
                <div id="pdf-capture-area">
                    {vendorsForPdf ? (
                        // When generating PDF, this renders ONE vendor at a time
                        generateHtmlPreviewContent(vendorsForPdf)
                    ) : (
                        // For normal screen view, this shows all vendors in sequence
                        formData.vendorsQuotes.map((vendor, index) => (
                            <div key={index} style={{ marginBottom: '2rem', borderBottom: '2px dashed #ccc', paddingBottom: '2rem' }}>
                               {generateHtmlPreviewContent([vendor])}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default AfComparativeStatementForm;