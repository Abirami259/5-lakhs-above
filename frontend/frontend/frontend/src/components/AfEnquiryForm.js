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
        cursor: 'not-allowed',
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
        verticalAlign: 'top',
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

function AfEnquiryForm({ purchaseId, onNextStep, onPreviousStep }) {
    const [formData, setFormData] = useState({
        purchaseId: purchaseId || '',
        lrNo: '',
        enquiryDate: getFormattedDate(),
        quotationDueDate: '',
        productNameFromPrevStep: '',
        headName: '', 
        headDesignation: '',
        vendorsForEnquiry: [],
        itemsForQuotation: [],
        termsAndConditions: [
            "The required delivery period for the supply of the items and the validity period for the rates quoted may also be separately mentioned.",
            "Advance payment or payment against delivery is not normally possible.",
            "Quotations should not be sent through anyone, unless specifically required to do so, under proper authorization, or delivered in person under any circumstances.",
            "Please note that quotations received in covers which are not sealed and which are received late will not be considered.",
            "Please mentioned separate GST Number",
            "Please avoid sending the quotations towards the close of the last date.",
        ],
        additionalTerms: [
            "Battery batch certificate shall be given indicating date of manufacturing (Not Before 6 Months)",
            "Please inspect UPS location for dimension of new batteries racks",
            "Old Batteries shall be taken from existing places",
            "New Batteries shall be shifted and installed at new places",
            "Please visit for installation and buy back of batteries.",
        ],
        isCompleted: false,
    });

    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('');
    const [messageType, setMessageType] = useState('');
    const [isCompleted, setIsCompleted] = useState(false);
    const [previewVendor, setPreviewVendor] = useState(null); // New state for individual vendor preview

    useEffect(() => {
        if (!purchaseId) return;

        const loadData = async () => {
            try {
                const responseStep1 = await fetch(`http://localhost:5000/api/afminutesmeeting/${purchaseId}`);
                const dataStep1 = responseStep1.ok ? await responseStep1.json() : {};

                const responseStep3 = await fetch(`http://localhost:5000/api/afenquiryform/${purchaseId}`);
                const dataStep3 = responseStep3.ok ? await responseStep3.json() : {};

                setFormData(prevData => {
                    const itemsToUse = (dataStep1.itemsToReplace?.length > 0)
                        ? dataStep1.itemsToReplace.map(item => ({
                            description: item.itemDescription,
                            quantity: item.quantity
                        }))
                        : [];
                    
                    const fetchedItemName = dataStep1.itemsToReplace?.[0]?.itemDescription?.split(' ')[0] || 'Item';
                    const fetchedLocation = dataStep1.itemsToReplace?.[0]?.location || 'GF';
                    const currentYear = new Date().getFullYear();

                    const newLrNo = `DCSE/${fetchedLocation}/${fetchedItemName}/${currentYear}`;

                    const fetchedProductName = dataStep1.subject || '';

                    const headMember = dataStep1.committeeMembers?.find(
                        member => member.designation?.toLowerCase().includes('professor & head')
                    );
                    
                    const dynamicAdditionalTerms = [
                        `${fetchedItemName} batch certificate shall be given indicating date of manufacturing (Not Before 6 Months)`,
                        `Please inspect ${fetchedItemName} for dimension`,
                        `Old ${fetchedItemName} shall be taken from existing places`,
                        `New ${fetchedItemName} shall be shifted and installed at new places`,
                        `Please visit for installation and buy back of ${fetchedItemName}`
                    ];


                    return {
                        ...prevData,
                        purchaseId: purchaseId,
                        lrNo: dataStep3.lrNo || newLrNo,
                        enquiryDate: dataStep3.enquiryDate || getFormattedDate(),
                        quotationDueDate: dataStep3.quotationDueDate || '',
                        productNameFromPrevStep: fetchedProductName,
                        headName: dataStep3.headName || headMember?.name || '', 
                        headDesignation: dataStep3.headDesignation || headMember?.designation || '',
                        itemsForQuotation: (dataStep3.itemsForQuotation?.length > 0)
                            ? dataStep3.itemsForQuotation
                            : itemsToUse,
                        vendorsForEnquiry: (dataStep3.vendorsForEnquiry?.length > 0)
                            ? dataStep3.vendorsForEnquiry
                            : [],
                        additionalTerms: dataStep3.additionalTerms?.length > 0 ? dataStep3.additionalTerms : dynamicAdditionalTerms,
                    };
                });
                setIsCompleted(dataStep3.isCompleted || false);

                if (responseStep3.ok) {
                    setStatus('Existing draft for Step 3 loaded successfully.');
                    setMessageType('success');
                } else {
                    setStatus('No existing draft found for Step 3. Data from previous steps loaded.');
                    setMessageType('warning');
                }
            } catch (error) {
                console.error('Error loading data for Enquiry Form:', error);
                setStatus('Could not load existing data for Enquiry Form. ' + error.message);
                setMessageType('error');
                setIsCompleted(false);
            }
        };
        loadData();
    }, [purchaseId]);

    const generateAllVendorPdfs = async () => {
        const vendors = formData.vendorsForEnquiry;
        if (!vendors || vendors.length === 0) {
            setStatus('No vendors added. Please add at least one vendor to generate PDFs.');
            setMessageType('error');
            return;
        }

        setIsLoading(true);
        setStatus(`Generating 1 of ${vendors.length} PDFs...`);
        setMessageType('warning');

        for (let i = 0; i < vendors.length; i++) {
            const vendor = vendors[i];
            setStatus(`Generating ${i + 1} of ${vendors.length} PDFs for ${vendor.name}...`);
            setPreviewVendor(vendor); // Set the preview to the current vendor

            // Wait for the DOM to update with the specific vendor's details
            await new Promise(resolve => setTimeout(resolve, 200));

            const input = document.getElementById('pdf-preview-content');
            if (!input) {
                console.error('Element not found: pdf-preview-content');
                continue; // Skip to the next vendor
            }

            try {
                const canvas = await html2canvas(input, {
                    scale: 2,
                    useCORS: true,
                    scrollY: -window.scrollY,
                });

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
                const sanitizedVendorName = vendor.name.replace(/[^a-zA-Z0-9]/g, '_');
                pdf.save(`${formData.purchaseId}-enquiry-${sanitizedVendorName}.pdf`);

            } catch (error) {
                console.error(`Error generating PDF for ${vendor.name}:`, error);
                setStatus(`Failed to generate PDF for ${vendor.name}.`);
                setMessageType('error');
            }
        }

        setPreviewVendor(null); // Reset preview to master view
        setIsLoading(false);
        setStatus('All vendor PDFs generated successfully.');
        setMessageType('success');
    };


    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({ ...prevData, [name]: value }));
    };

    const handleVendorChange = (index, e) => {
        const { name, value } = e.target;
        const newVendors = [...formData.vendorsForEnquiry];
        newVendors[index][name] = (name === 'slNo') ? parseInt(value) || '' : value;
        setFormData(prevData => ({ ...prevData, vendorsForEnquiry: newVendors }));
    };

    const addVendor = () => {
        const newSlNo = (formData.vendorsForEnquiry.length > 0 ? Math.max(...formData.vendorsForEnquiry.map(v => v.slNo || 0)) + 1 : 1);
        setFormData(prevData => ({
            ...prevData,
            vendorsForEnquiry: [
                ...prevData.vendorsForEnquiry,
                { slNo: newSlNo, name: '', address: '' }
            ],
        }));
    };

    const removeVendor = (index) => {
        setFormData(prevData => ({
            ...prevData,
            vendorsForEnquiry: prevData.vendorsForEnquiry.filter((_, i) => i !== index)
        }));
    };


    const handleSave = async (isCompleting = false) => {
        setIsLoading(true);
        setStatus('');
        setMessageType('');
        try {
            if (!formData.purchaseId) throw new Error('Purchase ID is required');
            
            if (!formData.quotationDueDate) {
                throw new Error('Please select a quotation due date.');
            }
            if (!formData.headName || !formData.headDesignation) {
                throw new Error('Please provide the Head\'s Name and Designation.');
            }
            if (formData.vendorsForEnquiry.length === 0) {
                throw new Error('Please add at least one vendor.');
            }
            const invalidVendor = formData.vendorsForEnquiry.some(vendor => !vendor.name || !vendor.address);
            if (invalidVendor) {
                throw new Error('All added vendors must have a Name and Address.');
            }
            
            if (!formData.productNameFromPrevStep) {
                throw new Error('Product name is required. Please ensure Step 1 data is complete.');
            }

            const url = `http://localhost:5000/api/afenquiryform/${formData.purchaseId}`;
            const payload = {
                ...formData,
                isCompleted: isCompleting,
                subject: `DCSE – Anna University – Quotation called for towards Purchase of ${formData.productNameFromPrevStep} – Reg.`,
            };
            
            const response = await fetch(url, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json();
                const errorMessage = errorData.message || (await response.text()) || 'Failed to save or update draft (unknown error).';
                throw new Error(errorMessage);
            }

            const responseData = await response.json();
            setIsCompleted(responseData.isCompleted || false);
            setStatus(isCompleting ? 'Step 3 completed and saved successfully!' : 'Draft saved successfully!');
            setMessageType('success');
            
            if(isCompleting && responseData.isCompleted) {
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ currentStep: 3 }),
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

    const generateHtmlPreviewContent = (specificVendor = null) => {
        const currentYear = new Date().getFullYear();
        const displayLrNo = formData.lrNo || `DCSE/GF/Batteries/${currentYear}`;
        const displayEnquiryDate = getDisplayDate(formData.enquiryDate);
        const displayQuotationDueDate = getDisplayDate(formData.quotationDueDate);
        const displayHeadName = formData.headName || '[Head Name]';
        const displayHeadDesignation = formData.headDesignation || '[Head Designation]';

        const autoGeneratedSubject = formData.productNameFromPrevStep
            ? `Sub: DCSE – Anna University – Quotation called for towards Purchase of ${formData.productNameFromPrevStep} – Reg.`
            : 'Sub: DCSE – Anna University – Quotation called for towards Purchase of [Item Name] – Reg.';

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

                <p style={{ margin: '0', fontWeight: 'bold' }}>{displayHeadName}</p>
                <p style={{ margin: '0 0 1rem 0' }}>{displayHeadDesignation}</p>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <p style={{ margin: '0', fontWeight: 'bold' }}>
                        Lr.No. {displayLrNo}
                    </p>
                    <p style={{ margin: '0', fontWeight: 'bold' }}>
                        Dated: {displayEnquiryDate}
                    </p>
                </div>
                
                <p style={{ marginBottom: '1.5rem', fontWeight: 'normal' }}>
                    due on {displayQuotationDueDate}.
                </p>
                
                <p style={{ margin: '0' }}>To</p>
                {specificVendor ? (
                    <div style={{ margin: '0 0 0.5rem 0' }}>
                        <p style={{ margin: '0' }}>M/s. {specificVendor.name}</p>
                        <p style={{ margin: '0' }}>{specificVendor.address}</p>
                    </div>
                ) : formData.vendorsForEnquiry?.length > 0 ? (
                    formData.vendorsForEnquiry.map((vendor, index) => (
                        <div key={index} style={{ margin: '0 0 0.5rem 0' }}>
                            <p style={{ margin: '0' }}>M/s. {vendor.name}</p>
                            <p style={{ margin: '0' }}>{vendor.address}</p>
                        </div>
                    ))
                ) : (
                    <p style={{ margin: '0 0 1.5rem 0' }}>To All Concerned Vendors,</p>
                )}
                
                <p style={{ marginTop: '1rem' }}>Sir/Madam,</p>

                <p style={{ textAlign: 'center', margin: '1.5rem 0', fontWeight: 'bold' }}>
                    {autoGeneratedSubject}
                </p>
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    --------------------
                </div>
                <p>
                    Please furnish your quotation, in duplicate, for the items described in the schedule below in a closed cover addressed to:
                </p>
                <div style={{ margin: '1rem 0' }}>
                    <p style={{ margin: '0', fontWeight: 'bold' }}>The Head of the Department</p>
                    <p style={{ margin: '0', fontWeight: 'bold' }}>Department of Computer Science and Engineering,</p>
                    <p style={{ margin: '0', fontWeight: 'bold' }}>CEG Campus, Anna University, Chennai – 600 025.</p>
                </div>
                <p>so as to reach on or before {displayQuotationDueDate}</p>

                <p style={{ marginTop: '1.5rem', fontWeight: 'normal' }}>
                    The cover containing the quotation in duplicate may be sent by post duly sealed with wax and superscripted as <strong>{"\"Quotation as per Lr.No. " + displayLrNo + ", Dated: " + displayEnquiryDate + " due on " + displayQuotationDueDate + "\""}</strong>.
                </p>
                <p>
                    Quotations should be furnished only for the items required and available in ready stock, for free delivery in the institution and should contain details such as (i) Make/Brand/Type of the items offered, (ii) Complete specifications of the items offered including the materials, (iii) Illustrative pamphlets/ drawings, (iv) HSN Code (v) ISI Certificate, if any wherever available.
                </p>
                <p>
                    ST and SC, packing and forwarding charges for free delivery in the institution should be furnished separately. The rates quoted will be taken as net and for free delivery in the institution, if the above details are not furnished.
                </p>
                <p>
                    The form of Certificate will be issued in respect of items for which C.S.T is chargeable. The ‘C’ or ‘D’ Form is not applicable in respect of this institution.
                </p>
                <p>
                    Off Season and Special Discount, if any, applicable to Educational Institution may please be indicated separately. In case of quoting special academic price the original price of the items may also be quoted.
                </p>

                <h3 style={{ marginTop: '2rem', marginBottom: '1rem', fontSize: '1.2rem', fontWeight: 'bold' }}>Item Description</h3>
                <table style={commonStyles.previewTable}>
                    <thead>
                        <tr>
                            <th style={commonStyles.previewTableTh}>Item Description</th>
                            <th style={commonStyles.previewTableTh}>Quantity in Nos.</th>
                        </tr>
                    </thead>
                    <tbody>
                        {formData.itemsForQuotation?.length > 0 ? (
                            formData.itemsForQuotation.map((item, index) => (
                                <tr key={index}>
                                    <td style={commonStyles.previewTableTd}>{item.description}</td>
                                    <td style={commonStyles.previewTableTd}>{item.quantity}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td style={commonStyles.previewTableTd} colSpan="2">No items to display.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
                
                <h3 style={{ marginTop: '2rem', marginBottom: '1rem', fontSize: '1.2rem', fontWeight: 'bold' }}>Terms and Conditions</h3>
                <ol style={{ marginLeft: '1.5rem', marginBottom: '2rem' }}>
                    {formData.additionalTerms.map((term, index) => (
                        <li key={index} style={{ marginBottom: '0.5rem' }}>{term}</li>
                    ))}
                </ol>

                <div style={{ textAlign: 'right', marginTop: '4rem' }}>
                    <p style={{ fontWeight: 'bold', margin: '0' }}>HEAD OF THE DEPARTMENT</p>
                </div>

                {/* The list of vendors is only shown in the master preview, not in individual letters */}
                {!specificVendor && (
                    <>
                        <h3 style={{ marginTop: '2rem', marginBottom: '1rem', fontSize: '1.2rem', fontWeight: 'bold' }}>List of Vendors</h3>
                        <table style={commonStyles.previewTable}>
                            <thead>
                                <tr>
                                    <th style={commonStyles.previewTableTh}>Sl. No.</th>
                                    <th style={commonStyles.previewTableTh}>Address</th>
                                    <th style={commonStyles.previewTableTh}>Sl. No.</th>
                                    <th style={commonStyles.previewTableTh}>Address</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(() => {
                                    const rows = [];
                                    const vendors = formData.vendorsForEnquiry;
                                    if (vendors?.length === 0) {
                                        return (
                                            <tr>
                                                <td style={commonStyles.previewTableTd} colSpan="4">No vendors added.</td>
                                            </tr>
                                        );
                                    }
                                    for (let i = 0; i < vendors.length; i += 2) {
                                        const vendor1 = vendors[i];
                                        const vendor2 = vendors[i + 1];

                                        rows.push(
                                            <tr key={i}>
                                                <td style={commonStyles.previewTableTd}>{vendor1?.slNo || ''}</td>
                                                <td style={commonStyles.previewTableTd}>
                                                    {vendor1?.name && `M/s. ${vendor1.name}`}<br />
                                                    {vendor1?.address}
                                                </td>
                                                <td style={commonStyles.previewTableTd}>{vendor2?.slNo || ''}</td>
                                                <td style={commonStyles.previewTableTd}>
                                                    {vendor2?.name && `M/s. ${vendor2.name}`}<br />
                                                    {vendor2?.address}
                                                </td>
                                            </tr>
                                        );
                                    }
                                    return rows;
                                })()}
                            </tbody>
                        </table>
                    </>
                )}
            </div>
        );
    };


    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Enquiry (Quotation Request - Step 3)</h1>
            {status && (
                <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>
                    {status}
                </div>
            )}
            <div style={commonStyles.formSection}>
                <h2 className="text-xl font-semibold text-blue-300 mb-4">Enquiry Details</h2>
                
                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Head's Name</label>
                    <input 
                        type="text" 
                        name="headName" 
                        value={formData.headName} 
                        onChange={handleChange} 
                        style={commonStyles.input} 
                        placeholder="e.g., Dr. S. Valli"
                        required 
                    />
                </div>
                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Head's Designation</label>
                    <input 
                        type="text" 
                        name="headDesignation" 
                        value={formData.headDesignation} 
                        onChange={handleChange} 
                        style={commonStyles.input} 
                        placeholder="e.g., Professor & Head"
                        required 
                    />
                </div>
                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Quotation Due Date</label>
                    <input 
                        type="date" 
                        name="quotationDueDate" 
                        value={formData.quotationDueDate} 
                        onChange={handleChange} 
                        style={commonStyles.input} 
                        required 
                    />
                </div>

                <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Items for Quotation (from Step 1)</h3>
                <table style={commonStyles.table}>
                    <thead>
                        <tr>
                            <th style={commonStyles.tableHeader}>Item Description</th>
                            <th style={commonStyles.tableHeader}>Quantity in Nos.</th>
                        </tr>
                    </thead>
                    <tbody>
                        {formData.itemsForQuotation?.length > 0 ? (
                            formData.itemsForQuotation.map((item, index) => (
                                <tr key={index}>
                                    <td style={commonStyles.tableCell}>
                                        <input
                                            type="text"
                                            value={item.description}
                                            readOnly
                                            style={{ ...commonStyles.input, border: 'none', ...commonStyles.readOnlyInput }}
                                        />
                                    </td>
                                    <td style={commonStyles.tableCell}>
                                        <input
                                            type="text"
                                            value={item.quantity}
                                            readOnly
                                            style={{ ...commonStyles.input, border: 'none', ...commonStyles.readOnlyInput }}
                                        />
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="2" style={{ ...commonStyles.tableCell, textAlign: 'center' }}>No items fetched from previous steps.</td>
                            </tr>
                        )}
                    </tbody>
                </table>

                <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Vendors for Quotation</h3>
                <table style={commonStyles.table}>
                    <thead>
                        <tr>
                            <th style={commonStyles.tableHeader}>Sl. No.</th>
                            <th style={commonStyles.tableHeader}>Vendor Name</th>
                            <th style={commonStyles.tableHeader}>Address</th>
                            <th style={commonStyles.tableHeader}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {formData.vendorsForEnquiry.map((vendor, index) => (
                            <tr key={index}>
                                <td style={commonStyles.tableCell}>
                                    <input
                                        type="number"
                                        name="slNo"
                                        value={vendor.slNo}
                                        onChange={(e) => handleVendorChange(index, e)}
                                        style={{ ...commonStyles.input, border: 'none', width: '60px' }}
                                    />
                                </td>
                                <td style={commonStyles.tableCell}>
                                    <input
                                        type="text"
                                        name="name"
                                        value={vendor.name}
                                        onChange={(e) => handleVendorChange(index, e)}
                                        style={{ ...commonStyles.input, border: 'none' }}
                                        required
                                    />
                                </td>
                                <td style={commonStyles.tableCell}>
                                    <textarea
                                        name="address"
                                        value={vendor.address}
                                        onChange={(e) => handleVendorChange(index, e)}
                                        style={{ ...commonStyles.input, border: 'none', minHeight: '50px' }}
                                        required
                                    />
                                </td>
                                <td style={commonStyles.tableCell}>
                                    <button
                                        type="button"
                                        onClick={() => removeVendor(index)}
                                        style={{ ...commonStyles.button, backgroundColor: '#dc3545', padding: '0.5rem 1rem' }}
                                    >
                                        Remove
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <button
                    type="button"
                    onClick={addVendor}
                    style={{ ...commonStyles.secondaryButton, padding: '0.5rem 1rem', marginTop: '1rem' }}
                >
                    Add Vendor
                </button>
            </div>

            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button 
                    onClick={generateAllVendorPdfs} 
                    disabled={isLoading}
                    style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}
                >
                    Generate All Vendor PDFs
                </button>
                <button
                    onClick={() => handleSave(false)}
                    disabled={isLoading}
                    style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}
                >
                    Save Draft
                </button>
                <button
                    onClick={() => handleSave(true)}
                    disabled={isLoading || isCompleted}
                    style={{ ...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}) }}
                >
                    {isCompleted ? 'Step 3 Completed' : 'Complete Step 3'}
                </button>
                <button
                    onClick={onNextStep}
                    disabled={!isCompleted}
                    style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(!isCompleted ? commonStyles.buttonDisabled : {}) }}
                >
                    Proceed to Next Step
                </button>
            </div>

            <h2 className="text-2xl font-bold mt-10 mb-4 text-center text-blue-400">PDF Preview</h2>
            <div style={commonStyles.previewSection}>
                {generateHtmlPreviewContent(previewVendor)}
            </div>
        </div>
    );
}

export default AfEnquiryForm;