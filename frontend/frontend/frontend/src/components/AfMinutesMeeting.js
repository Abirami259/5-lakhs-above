import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas'; // Note: This is no longer used by the PDF download function but is kept here to avoid breaking other parts of your app.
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
        color: 'white',
        fontSize: '1rem',
    },
    textarea: {
        width: '100%',
        padding: '0.75rem',
        borderRadius: '0.5rem',
        border: '1px solid #415A77',
        backgroundColor: '#0D1B2A',
        color: 'white',
        fontSize: '1rem',
        minHeight: '60px',
        resize: 'vertical',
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
        fontSize: '0.9rem',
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
        width: 'auto',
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

function AfMinutesMeeting({ purchaseId, onNextStep, onPreviousStep }) {
    const [formData, setFormData] = useState({
        purchaseId: purchaseId || '',
        subject: '',
        meetingDate: getFormattedDate(),
        meetingTime: '',
        meetingLocation: "",
        productLocation: "",
        committeeMembers: [
            { slNo: 1, name: '', designation: '', department: '' }
        ],
        itemsToReplace: [
            { slNo: 1, itemDescription: '', location: '', quantity: 1, stockEntry: '' }
        ],
        isCompleted: false,
    });

    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('');
    const [messageType, setMessageType] = useState('');
    const [isCompleted, setIsCompleted] = useState(false);

    useEffect(() => {
        if (!purchaseId) return;

        const loadData = async () => {
            try {
                const responsePurchase = await fetch(`http://localhost:5000/api/purchases/${purchaseId}`);
                const purchaseData = responsePurchase.ok ? await responsePurchase.json() : {};

                const responseMinutes = await fetch(`http://localhost:5000/api/afminutesmeeting/${purchaseId}`);
                const existingData = responseMinutes.ok ? await responseMinutes.json() : {};

                setFormData(prevData => {
                    const loadedCommitteeMembers = existingData.committeeMembers && existingData.committeeMembers.length > 0
                        ? existingData.committeeMembers
                        : [{ slNo: 1, name: '', designation: '', department: '' }];

                    const loadedItemsToReplace = existingData.itemsToReplace && existingData.itemsToReplace.length > 0
                        ? existingData.itemsToReplace.map((item, index) => ({
                            slNo: index + 1,
                            itemDescription: item.itemDescription,
                            location: item.location,
                            quantity: item.quantity,
                            stockEntry: item.stockEntry,
                        }))
                        : [{ slNo: 1, itemDescription: '', location: '', quantity: 1, stockEntry: '' }];

                    return {
                        ...prevData,
                        purchaseId: purchaseId,
                        subject: existingData.subject || purchaseData.itemName || '',
                        meetingDate: existingData.meetingDate || getFormattedDate(),
                        meetingTime: existingData.meetingTime || '',
                        meetingLocation: existingData.meetingLocation || '',
                        productLocation: existingData.productLocation || '',
                        committeeMembers: loadedCommitteeMembers,
                        itemsToReplace: loadedItemsToReplace,
                        isCompleted: existingData.isCompleted || false,
                    };
                });
                setIsCompleted(existingData.isCompleted || false);

                if (responseMinutes.ok) {
                    setStatus('Existing draft loaded successfully.');
                    setMessageType('success');
                } else {
                    setStatus('No existing draft found. Please fill out the form.');
                    setMessageType('warning');
                    setIsCompleted(false);
                }
            } catch (error) {
                console.error('Error loading data for Minutes Meeting:', error);
                setStatus('Could not load existing data. ' + error.message);
                setMessageType('error');
                setIsCompleted(false);
            }
        };
        loadData();
    }, [purchaseId]);

    // ==================================================================
    // === THIS IS THE CORRECTED AND REPLACED PDF GENERATION FUNCTION ===
    // ==================================================================
    const handleGenerateDownloadPdf = (fileName) => {
        setStatus('Generating PDF...');
        setMessageType('warning');

        try {
            const doc = new jsPDF('p', 'mm', 'a4');
            const pageWidth = doc.internal.pageSize.getWidth();
            let y = 20; // This will be our vertical cursor

            // --- Document Titles ---
            const displayProductName = formData.subject || 'BATTERIES FOR UPS';

            doc.setFontSize(14);
            doc.setFont(undefined, 'bold');

            // CORRECTED: Underline using the 'flags' option within doc.text()
            const title1 = 'MINUTES OF THE MEETING OF TECHNICAL COMMITTEE';
            const title1Width = doc.getTextWidth(title1);
            doc.text(title1, (pageWidth - title1Width) / 2, y, { flags: 'underline' });
            y += 8;

            const title2 = `PURCHASE OF ${displayProductName.toUpperCase()}`;
            const title2Width = doc.getTextWidth(title2);
            doc.text(title2, (pageWidth - title2Width) / 2, y, { flags: 'underline' });
            y += 15;

            // Reset font for the body
            doc.setFontSize(11);
            doc.setFont(undefined, 'normal');

            // --- Introduction Paragraph ---
            const introText = `The Technical Committee constituted for the Department of Computer Science and Engineering met on ${getDisplayDate(formData.meetingDate)} at ${formData.meetingTime || 'N/A'} in the ${formData.meetingLocation || 'N/A'} to replace the ${displayProductName} available in the ${formData.productLocation || 'N/A'}, with the following Members:`;
            const splitIntro = doc.splitTextToSize(introText, pageWidth - 40); // 20mm margin left/right
            doc.text(splitIntro, 20, y);
            y += (splitIntro.length * 5) + 5; // Adjust y position

            // --- Committee Members Table ---
            const membersHead = [['Sl. No.', 'Name', 'Designation', 'Department']];
            const membersBody = formData.committeeMembers.map(m => [m.slNo, m.name, m.designation, m.department]);

            doc.autoTable({
                startY: y,
                head: membersHead,
                body: membersBody,
                theme: 'grid',
                headStyles: { fillColor: [220, 220, 220], textColor: 0 },
                margin: { left: 20, right: 20 },
            });
            y = doc.autoTable.previous.finalY + 10;

            // --- Second Paragraph ---
            const observationText = 'The Technical Committee members observed that the following items are not in working condition:';
            doc.text(observationText, 20, y);
            y += 10;

            // --- Items to Replace Table ---
            const itemsHead = [['Sl. No.', 'Item Description', 'Location', 'Quantity', 'Stock Entry']];
            const itemsBody = formData.itemsToReplace.map(item => [item.slNo, item.itemDescription, item.location, item.quantity, item.stockEntry]);

            doc.autoTable({
                startY: y,
                head: itemsHead,
                body: itemsBody,
                theme: 'grid',
                headStyles: { fillColor: [220, 220, 220], textColor: 0 },
                margin: { left: 20, right: 20 },
            });
            y = doc.autoTable.previous.finalY + 10;

            // --- Recommendation Paragraph ---
            const recommendationText = 'Hence, the Technical committee members recommended that, the above items may be replaced under buy back scheme.';
            const splitRecommendation = doc.splitTextToSize(recommendationText, pageWidth - 40);
            doc.text(splitRecommendation, 20, y);
            y = doc.autoTable.previous.finalY + 40; // Add significant space for signatures

            // --- Signatures Section (Improved Alignment) ---
            const signatureBody = [
                // First row for signature space
                formData.committeeMembers.map(() => '\n\n\n'),
                // Second row for names
                formData.committeeMembers.map(member => member.name || 'Name'),
                // Third row for designation
                formData.committeeMembers.map(member => member.designation || 'Designation'),
                // Fourth row for department
                formData.committeeMembers.map(member => member.department || 'Department'),
            ];

            doc.autoTable({
                startY: y,
                body: signatureBody,
                theme: 'plain', // No borders
                styles: {
                    halign: 'center',
                    fontSize: 10,
                },
                columnStyles: {
                    0: { cellWidth: 'auto' },
                },
            });

            // Save the PDF
            doc.save(fileName);
            setStatus('PDF generated and downloaded successfully!');
            setMessageType('success');

        } catch (error) {
            console.error('Error generating PDF:', error);
            setStatus('Failed to generate PDF. Please try again.');
            setMessageType('error');
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleCommitteeMemberChange = (index, e) => {
        const { name, value } = e.target;
        const newMembers = [...formData.committeeMembers];
        newMembers[index][name] = (name === 'slNo') ? parseInt(value) || '' : value;
        setFormData(prevData => ({
            ...prevData,
            committeeMembers: newMembers,
        }));
    };

    const addCommitteeMember = () => {
        setFormData(prevData => ({
            ...prevData,
            committeeMembers: [...prevData.committeeMembers, { slNo: (prevData.committeeMembers.length > 0 ? Math.max(...prevData.committeeMembers.map(m => m.slNo || 0)) + 1 : 1), name: '', designation: '', department: '' }],
        }));
    };

    const removeCommitteeMember = (index) => {
        setFormData(prevData => ({
            ...prevData,
            committeeMembers: prevData.committeeMembers.filter((_, i) => i !== index)
        }));
    };

    const handleItemToReplaceChange = (index, e) => {
        const { name, value } = e.target;
        const newItems = [...formData.itemsToReplace];
        newItems[index][name] = name === 'slNo' || name === 'quantity' ? parseInt(value) || '' : value;
        setFormData(prevData => ({
            ...prevData,
            itemsToReplace: newItems,
        }));
    };

    const addItemToReplace = () => {
        setFormData(prevData => ({
            ...prevData,
            itemsToReplace: [...prevData.itemsToReplace, { slNo: prevData.itemsToReplace.length + 1, itemDescription: '', location: '', quantity: 1, stockEntry: '' }],
        }));
    };

    const removeItemToReplace = (index) => {
        setFormData(prevData => ({
            ...prevData,
            itemsToReplace: prevData.itemsToReplace.filter((_, i) => i !== index)
        }));
    };


    const handleSave = async (isCompleting = false) => {
        setIsLoading(true);
        setStatus('');
        setMessageType('');
        try {
            if (!formData.purchaseId) throw new Error('Purchase ID is required.');
            if (!formData.subject) throw new Error('Product Name could not be fetched. Please ensure product was created correctly in the initial form.');
            if (!formData.meetingDate) throw new Error('Meeting Date is required.');
            if (!formData.meetingTime) throw new Error('Meeting Time is required.');
            if (!formData.meetingLocation) throw new Error('Meeting Location is required.');
            if (!formData.productLocation) throw new Error('Product Location is required.');

            if (formData.committeeMembers.length === 0 || formData.committeeMembers.some(m => !m.name)) {
                throw new Error('Please add at least one committee member with a name.');
            }
            if (formData.itemsToReplace.length === 0 || formData.itemsToReplace.some(item => !item.itemDescription || !item.quantity)) {
                throw new Error('Please add at least one item to replace with description and quantity.');
            }


            const url = `http://localhost:5000/api/afminutesmeeting/${formData.purchaseId}`;
            const payload = {
                purchaseId: formData.purchaseId,
                subject: formData.subject,
                meetingDate: formData.meetingDate,
                meetingTime: formData.meetingTime,
                meetingLocation: formData.meetingLocation,
                productLocation: formData.productLocation,
                committeeMembers: formData.committeeMembers,
                committeeRecommendation: 'The committee recommended that the items be replaced under buy back scheme.',
                itemsToReplace: formData.itemsToReplace,
                isCompleted: isCompleting,
            };

            console.log("DEBUG: Payload being sent to backend:", payload);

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
            setStatus(isCompleting ? 'Step 1 completed and saved successfully!' : 'Draft saved successfully!');
            setMessageType('success');

            if (isCompleting && responseData.isCompleted) {
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ currentStep: 1 }),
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

    const resetForm = () => {
        setFormData(prevData => ({
            purchaseId: purchaseId || '',
            subject: prevData.subject || '',
            meetingDate: getFormattedDate(),
            meetingTime: '',
            meetingLocation: "",
            productLocation: "",
            committeeMembers: [{ slNo: 1, name: '', designation: '', department: '' }],
            itemsToReplace: [{ slNo: 1, itemDescription: '', location: '', quantity: 1, stockEntry: '' }],
            isCompleted: false,
        }));
        setIsCompleted(false);
        setStatus('');
        setMessageType('');
    };

    const generateHtmlPreviewContent = () => {
        const displayProductName = formData.subject || 'BATTERIES FOR UPS';
        const displayMeetingDate = getDisplayDate(formData.meetingDate);
        const displayMeetingTime = formData.meetingTime || '11:11';
        const displayMeetingLocation = formData.meetingLocation || 'DCSE';
        const displayProductLocation = formData.productLocation || '[get input from user as location of the product like this]';

        return (
            <div style={commonStyles.previewContent} id="pdf-preview-content">
                <p style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.2rem', margin: '0.5rem 0 1rem 0', textDecoration: 'underline' }}>MINUTES OF THE MEETING OF TECHNICAL COMMITTEE</p>
                <p style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.2rem', margin: '0.5rem 0 1rem 0', textDecoration: 'underline' }}>PURCHASE OF {displayProductName.toUpperCase()}</p>

                <p style={{ textIndent: '1rem' }}>
                    The Technical Committee constituted for the Department of Computer Science and Engineering met on {displayMeetingDate} at {displayMeetingTime} in the {displayMeetingLocation} to replace the {displayProductName} available in the {displayProductLocation}, with the following Members :
                </p>

                <ul style={{ marginBottom: '1rem' }}>
                    {formData.committeeMembers?.map((member, index) => (
                        <li key={index}>{member.slNo}. {member.name}, {member.designation || 'N/A'}, {member.department || 'N/A'}</li>
                    ))}
                    {formData.committeeMembers?.length === 0 && <li>No members listed.</li>}
                </ul>

                <p style={{ textIndent: '1rem' }}>The Technical Committee members observed that the following items are not in working condition:</p>

                <table style={commonStyles.previewTable}>
                    <thead>
                        <tr>
                            <th style={commonStyles.previewTableTh}>Sl. No.</th>
                            <th style={commonStyles.previewTableTh}>Item Description</th>
                            <th style={commonStyles.previewTableTh}>Location</th>
                            <th style={commonStyles.previewTableTh}>Quantity in Nos.</th>
                            <th style={commonStyles.previewTableTh}>Stock Entry</th>
                        </tr>
                    </thead>
                    <tbody>
                        {formData.itemsToReplace?.length > 0 ? (
                            formData.itemsToReplace.map((item, index) => (
                                <tr key={index}>
                                    <td style={commonStyles.previewTableTd}>{item.slNo}</td>
                                    <td style={commonStyles.previewTableTd}>{item.itemDescription}</td>
                                    <td style={commonStyles.previewTableTd}>{item.location || '-'}</td>
                                    <td style={commonStyles.previewTableTd}>{item.quantity}</td>
                                    <td style={commonStyles.previewTableTd}>{item.stockEntry || '-'}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" style={{ ...commonStyles.previewTableTd, textAlign: 'center' }}>No items listed.</td>
                            </tr>
                        )}
                    </tbody>
                </table>

                <p style={{ textIndent: '1rem' }}>
                    Hence, the Technical committee members recommended that, the above items may be replaced under buy back scheme.
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', marginTop: '4rem', width: '100%' }}>
                    {formData.committeeMembers?.map((member, index) => (
                        <div key={index} style={{ textAlign: 'center', margin: '10px', minWidth: '150px' }}>
                            <div style={{ height: '30px' }}>{/* Space for signature */}</div>
                            <hr style={{ borderTop: '1px solid #000', marginBottom: '0.2rem' }} />
                            <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 'bold' }}>{member.name || 'Name'}</p>
                            <p style={{ margin: 0, fontSize: '0.8rem' }}>{member.designation || 'Designation'}</p>
                            <p style={{ margin: 0, fontSize: '0.8rem' }}>{member.department || 'Department'}</p>
                        </div>
                    ))}
                </div>
            </div>
        );
    };


    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Minutes (Technical Committee) (Step 1)</h1>
            {status && (
                <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>
                    {status}
                </div>
            )}
            <div style={commonStyles.formSection}>
                <h2 className="text-xl font-semibold text-blue-300 mb-4">Meeting Details</h2>

                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Meeting Location</label>
                    <input type="text" name="meetingLocation" value={formData.meetingLocation} onChange={handleChange} style={commonStyles.input} required />
                </div>
                
                {/* === THIS IS THE NEWLY ADDED BLOCK === */}
                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Meeting Date</label>
                    <input type="date" name="meetingDate" value={formData.meetingDate} onChange={handleChange} style={commonStyles.input} required />
                </div>
                {/* ==================================== */}

                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Meeting Time</label>
                    <input type="time" name="meetingTime" value={formData.meetingTime} onChange={handleChange} style={commonStyles.input} required />
                </div>

                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Product Location</label>
                    <input type="text" name="productLocation" value={formData.productLocation} onChange={handleChange} style={commonStyles.input} required />
                </div>

                <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Technical Committee Members</h3>
                <table style={commonStyles.table}>
                    <thead>
                        <tr>
                            <th style={commonStyles.tableHeader}>Sl. No.</th>
                            <th style={commonStyles.tableHeader}>Name</th>
                            <th style={commonStyles.tableHeader}>Designation</th>
                            <th style={commonStyles.tableHeader}>Department</th>
                            <th style={commonStyles.tableHeader}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {formData.committeeMembers.map((member, index) => (
                            <tr key={index}>
                                <td style={commonStyles.tableCell}><input type="number" name="slNo" value={member.slNo} onChange={(e) => handleCommitteeMemberChange(index, e)} style={{ ...commonStyles.input, border: 'none', width: '50px' }} /></td>
                                <td style={commonStyles.tableCell}><input type="text" name="name" value={member.name} onChange={(e) => handleCommitteeMemberChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} required /></td>
                                <td style={commonStyles.tableCell}><input type="text" name="designation" value={member.designation} onChange={(e) => handleCommitteeMemberChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
                                <td style={commonStyles.tableCell}><input type="text" name="department" value={member.department} onChange={(e) => handleCommitteeMemberChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
                                <td style={commonStyles.tableCell}>
                                    <button type="button" onClick={() => removeCommitteeMember(index)} style={{ ...commonStyles.button, backgroundColor: '#dc3545', padding: '0.5rem 1rem' }}>Remove</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <button onClick={addCommitteeMember} style={{ ...commonStyles.secondaryButton, padding: '0.5rem 1rem' }}>Add Member</button>

                <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Items Not in Working Condition</h3>
                <table style={commonStyles.table}>
                    <thead>
                        <tr>
                            <th style={commonStyles.tableHeader}>Sl. No.</th>
                            <th style={commonStyles.tableHeader}>Item Description</th>
                            <th style={commonStyles.tableHeader}>Location</th>
                            <th style={commonStyles.tableHeader}>Quantity</th>
                            <th style={commonStyles.tableHeader}>Stock Entry</th>
                            <th style={commonStyles.tableHeader}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {formData.itemsToReplace.map((item, index) => (
                            <tr key={index}>
                                <td style={commonStyles.tableCell}><input type="number" name="slNo" value={item.slNo} onChange={(e) => handleItemToReplaceChange(index, e)} style={{ ...commonStyles.input, border: 'none', width: '50px' }} /></td>
                                <td style={commonStyles.tableCell}><input type="text" name="itemDescription" value={item.itemDescription} onChange={(e) => handleItemToReplaceChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} required /></td>
                                <td style={commonStyles.tableCell}><input type="text" name="location" value={item.location} onChange={(e) => handleItemToReplaceChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
                                <td style={commonStyles.tableCell}><input type="number" name="quantity" value={item.quantity} onChange={(e) => handleItemToReplaceChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} required /></td>
                                <td style={commonStyles.tableCell}><input type="text" name="stockEntry" value={item.stockEntry} onChange={(e) => handleItemToReplaceChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
                                <td style={commonStyles.tableCell}>
                                    <button type="button" onClick={() => removeItemToReplace(index)} style={{ ...commonStyles.button, backgroundColor: '#dc3545', padding: '0.5rem 1rem' }}>Remove</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <button onClick={addItemToReplace} style={{ ...commonStyles.secondaryButton, padding: '0.5rem 1rem', marginTop: '1rem' }}>Add Item</button>
            </div>
            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button onClick={() => handleGenerateDownloadPdf(`${formData.purchaseId}-technical-committee-minutes.pdf`)} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Generate & Download PDF</button>
                <button onClick={() => handleSave(false)} disabled={isLoading} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}>Save Draft</button>
                <button onClick={resetForm} disabled={isCompleted} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isCompleted ? commonStyles.buttonDisabled : {}) }}>Reset</button>
                <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}) }}>
                    {isCompleted ? 'Step 1 Completed' : 'Complete Step 1'}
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

export default AfMinutesMeeting;