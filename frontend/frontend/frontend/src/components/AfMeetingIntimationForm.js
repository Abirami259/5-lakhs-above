import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import html2canvas from 'html2canvas';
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
        justifyContent: 'flex-end',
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

function AfMeetingIntimationForm({ purchaseId, onNextStep, onPreviousStep }) {
    const [formData, setFormData] = useState({
        purchaseId: purchaseId || '',
        meetingDate: '',
        meetingTime: '',
        attendees: [],
        headName: '',
        headDesignation: '',
        lrNo: '', 
        productName: '',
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
                // Fetch data from Step 1 (for meeting time/date fallback and product name)
                const responseStep1 = await fetch(`http://localhost:5000/api/afminutesmeeting/${purchaseId}`);
                const dataStep1 = responseStep1.ok ? await responseStep1.json() : {};

                // Fetch data from Step 2 (afconvenerapproval) to get the subject/product name
                const responseStep2 = await fetch(`http://localhost:5000/api/afconvenerapproval/${purchaseId}`);
                const dataStep2 = responseStep2.ok ? await responseStep2.json() : {};

                // Fetch data from Step 3 (for Lr.No and head details)
                const responseStep3 = await fetch(`http://localhost:5000/api/afenquiryform/${purchaseId}`);
                const dataStep3 = responseStep3.ok ? await responseStep3.json() : {};

                // Fetch data from Step 5 (current form)
                const responseStep5 = await fetch(`http://localhost:5000/api/afmeetingintimation/${purchaseId}`);
                const dataStep5 = responseStep5.ok ? await responseStep5.json() : {};

                setFormData(prevData => {
                    const initialAttendees = (dataStep5.attendees?.length > 0)
                        ? dataStep5.attendees
                        : [{ slNo: 1, name: '', designation: '', department: '' }];

                    const fetchedProductName = dataStep1.subject || '[Product Name]';
                    
                    return {
                        ...prevData,
                        purchaseId: purchaseId,
                        meetingDate: dataStep5.meetingDate || dataStep1.meetingDate || getFormattedDate(),
                        meetingTime: dataStep5.meetingTime || dataStep1.meetingTime || '11:00',
                        attendees: initialAttendees,
                        headName: dataStep3.headName || '',
                        headDesignation: dataStep3.headDesignation || '',
                        lrNo: dataStep3.lrNo || `DCSE/GF/Batteries/${new Date().getFullYear()}`,
                        productName: fetchedProductName,
                    };
                });
                setIsCompleted(dataStep5.isCompleted || false);

                if (responseStep5.ok) {
                    setStatus('Existing draft for Step 5 loaded successfully.');
                    setMessageType('success');
                } else {
                    setStatus('No existing draft found for Step 5. Data from previous steps loaded.');
                    setMessageType('warning');
                }
            } catch (error) {
                console.error('Error loading data for Meeting Intimation:', error);
                setStatus('Could not load existing data for Meeting Intimation. ' + error.message);
                setMessageType('error');
                setIsCompleted(false);
            }
        };
        loadData();
    }, [purchaseId]);

    const handleGenerateDownloadPdf = (fileName) => {
        const input = document.getElementById('pdf-preview-content');
        if (!input) {
            console.error('Element not found: pdf-preview-content');
            return;
        }

        html2canvas(input, {
            scale: 2, // Use a higher scale for better resolution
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

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({ ...prevData, [name]: value }));
    };

    const handleAttendeeChange = (index, e) => {
        const { name, value } = e.target;
        const newAttendees = [...formData.attendees];
        newAttendees[index][name] = (name === 'slNo') ? parseInt(value) || '' : value;
        setFormData(prevData => ({ ...prevData, attendees: newAttendees }));
    };

    const addAttendee = () => {
        const newSlNo = (formData.attendees.length > 0 ? Math.max(...formData.attendees.map(a => a.slNo || 0)) + 1 : 1);
        setFormData(prevData => ({
            ...prevData,
            attendees: [
                ...prevData.attendees,
                { slNo: newSlNo, name: '', designation: '', department: '' }
            ],
        }));
    };

    const removeAttendee = (index) => {
        setFormData(prevData => ({
            ...prevData,
            attendees: prevData.attendees.filter((_, i) => i !== index)
        }));
    };

    const handleSave = async (isCompleting = false) => {
        setIsLoading(true);
        setStatus('');
        setMessageType('');
        try {
            if (!formData.purchaseId) throw new Error('Purchase ID is required');
            if (!formData.meetingDate || !formData.meetingTime) {
                throw new Error('Meeting Date and Time could not be fetched. Please ensure Step 1 is completed with these details.');
            }
            if (formData.attendees.length === 0 || formData.attendees.some(a => !a.name)) {
                throw new Error('Please add at least one attendee with a name.');
            }

            const url = `http://localhost:5000/api/afmeetingintimation/${formData.purchaseId}`;
            const payload = {
                purchaseId: formData.purchaseId,
                meetingDate: formData.meetingDate,
                meetingTime: formData.meetingTime,
                attendees: formData.attendees,
                isCompleted: isCompleting,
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
            setStatus(isCompleting ? 'Step 5 completed and saved successfully!' : 'Draft saved successfully!');
            setMessageType('success');
            
            if(isCompleting && responseData.isCompleted) {
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ currentStep: 5 }),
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

    const generateHtmlPreviewContent = () => {
        const currentYear = new Date().getFullYear();
        const dynamicHeadName = formData.headName || "[Head Name]"; 
        const dynamicHeadDesignation = formData.headDesignation || "[Head Designation]";
        const dynamicLrNo = formData.lrNo || `DCSE/GF/Batteries/${currentYear}`; 
        const dynamicProductName = formData.productName || "[Product Name]"; 
        const staticEnquiryDate = getDisplayDate(getFormattedDate());
        const staticMeetingVenue = "Department of Computer Science and Engineering, Anna University, Chennai – 25.";
        const staticFixedSubject = "Sub: To attend the University Purchase Committee Meeting – Reg.";
        const staticHeadOfAccount = "4.2.25 - DCSE – (xxv) Computer / Equipment Maintenance";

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

                <p style={{ margin: '0', fontWeight: 'bold' }}>{dynamicHeadName}</p>
                <p style={{ margin: '0 0 1rem 0' }}>{dynamicHeadDesignation}</p>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <p style={{ margin: '0', fontWeight: 'bold' }}>
                        Lr.No. {dynamicLrNo}
                    </p>
                    <p style={{ margin: '0', fontWeight: 'bold' }}>
                        Dated: {staticEnquiryDate}
                    </p>
                </div>

                <p style={{ fontWeight: 'bold', textAlign: 'center', margin: '1.5rem 0' }}>{staticFixedSubject}</p>
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>-----</div>

                <p style={{ margin: '0' }}>To</p>
                <ol style={{ marginLeft: '1.5rem', marginBottom: '1.5rem', marginTop: '0.5rem' }}>
                    {formData.attendees.map((attendee, index) => (
                        <li key={index} style={{ marginBottom: '0.5rem' }}>
                            {attendee.name}, {attendee.designation}<br />
                            {attendee.department}, Anna University, Chennai – 25.
                        </li>
                    ))}
                </ol>

                <p>
                    The University Purchase Committee meeting is scheduled on {getDisplayDate(formData.meetingDate)} at {formData.meetingTime} in the {staticMeetingVenue}, in connection with purchase of {dynamicProductName} under the Head of Account “{staticHeadOfAccount}”. Please make it convenient to attend the meeting.
                </p>

                {/* The attendees table that was here has been REMOVED */}

                <div style={{ ...commonStyles.signatureContainer, marginTop: '8rem' }}>
                    <div style={commonStyles.signatureBlock}>
                        <p style={{ fontWeight: 'bold', margin: '0' }}>{dynamicHeadName}</p>
                        <p style={{ margin: '0' }}>{dynamicHeadDesignation}</p>
                    </div>
                </div>
            </div>
        );
    };


    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Meeting Intimation (Step 5)</h1>
            {status && (
                <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>
                    {status}
                </div>
            )}
            <div style={commonStyles.formSection}>
                <h2 className="text-xl font-semibold text-blue-300 mb-4">Meeting Details</h2>
                
                <p><strong>Purchase ID:</strong> {purchaseId}</p>

                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Meeting Date</label>
                    <input type="date" name="meetingDate" value={formData.meetingDate} onChange={handleChange} style={commonStyles.input} required />
                </div>
                <div style={commonStyles.formGroup}>
                    <label style={commonStyles.label}>Meeting Time</label>
                    <input type="time" name="meetingTime" value={formData.meetingTime} onChange={handleChange} style={commonStyles.input} required />
                </div>
                
                <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Attendees</h3>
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
                        {formData.attendees.map((attendee, index) => (
                            <tr key={index}>
                                <td style={commonStyles.tableCell}>
                                    <input type="number" name="slNo" value={attendee.slNo} onChange={(e) => handleAttendeeChange(index, e)} style={{ ...commonStyles.input, width: '50px' }} />
                                </td>
                                <td style={commonStyles.tableCell}>
                                    <input type="text" name="name" value={attendee.name} onChange={(e) => handleAttendeeChange(index, e)} style={commonStyles.input} required />
                                </td>
                                <td style={commonStyles.tableCell}>
                                    <input type="text" name="designation" value={attendee.designation} onChange={(e) => handleAttendeeChange(index, e)} style={commonStyles.input} />
                                </td>
                                <td style={commonStyles.tableCell}>
                                    <input type="text" name="department" value={attendee.department} onChange={(e) => handleAttendeeChange(index, e)} style={commonStyles.input} />
                                </td>
                                <td style={commonStyles.tableCell}>
                                    <button type="button" onClick={() => removeAttendee(index)} style={{ ...commonStyles.button, backgroundColor: '#dc3545', padding: '0.5rem 1rem' }}>Remove</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <button type="button" onClick={addAttendee} style={{ ...commonStyles.secondaryButton, padding: '0.5rem 1rem', marginTop: '1rem' }}>Add Attendee</button>
            </div>

            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button onClick={() => handleGenerateDownloadPdf(`${formData.purchaseId}-meeting-intimation.pdf`)} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Generate & Download PDF</button>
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
                    {isCompleted ? 'Step 5 Completed' : 'Complete Step 5'}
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
                {generateHtmlPreviewContent()}
            </div>
        </div>
    );
}

export default AfMeetingIntimationForm;