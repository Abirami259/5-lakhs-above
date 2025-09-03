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


function AfSupplyOrder({ purchaseId, onNextStep, onPreviousStep }) {
    const [formData, setFormData] = useState({
        purchaseId: purchaseId || '',
        workOrderNo: '',
        workOrderDate: getFormattedDate(),
        vendorName: '',
        vendorAddress: '',
        subject: '',
        refDetails: '',
        items: [],
        gstDetails: [],
        totalAmount: 0,
        buyBackDetails: {
            itemDescription: '',
            quantity: '',
            ratePerUnit: 0,
            amount: 0,
        },
        netTotal: 0,
        isCompleted: false,
        quotationNo: '',
        quotationDate: '',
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
                const [responseStep1, responseStep4, responseStep6, responseStep9] = await Promise.all([
                    fetch(`http://localhost:5000/api/afminutesmeeting/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afcomparativestatement/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afminutesgeneral/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                    fetch(`http://localhost:5000/api/afsupplyorder/${purchaseId}`).then(res => res.ok ? res.json() : {}),
                ]);

                const dataStep1 = responseStep1;
                const dataStep4 = responseStep4;
                const dataStep6 = responseStep6;
                const existingData = responseStep9;

                const recommendedVendor = dataStep4.vendorsQuotes?.find(v => (parseFloat(v.netValue) || Infinity) === Math.min(...(dataStep4.vendorsQuotes || []).map(v => parseFloat(v.netValue) || Infinity)));

                const newItems = dataStep4.itemsForComparison?.map((item, index) => {
                    const quotedItem = recommendedVendor?.quotedItems.find(q => q.itemDescription === item.description);
                    return {
                        slNo: index + 1,
                        itemDescription: item.description,
                        quantity: item.quantity,
                        ratePerUnit: quotedItem?.ratePerUnit || 0,
                        amount: quotedItem?.amount || 0,
                        tax: quotedItem?.gstAmount || 0,
                        totalCost: quotedItem?.total || 0,
                    };
                }) || [];

                const combinedData = {
                    ...formData,
                    ...existingData,
                    workOrderNo: existingData.workOrderNo || `DCSE/25GF-19/SMF Battery 102 nos/${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
                    workOrderDate: existingData.workOrderDate || getFormattedDate(),
                    vendorName: existingData.vendorName || recommendedVendor?.name || '',
                    vendorAddress: existingData.vendorAddress || recommendedVendor?.address || '',
                    subject: existingData.subject || dataStep1.subject || '',
                    refDetails: existingData.refDetails || 'EPS|CKP|NOV|2312',
                    items: existingData.items?.length > 0 ? existingData.items : newItems,
                    totalAmount: existingData.totalAmount || dataStep6.lowestQuotation?.totalCost || 0,
                    netTotal: existingData.netTotal || dataStep6.negotiatedQuotation?.totalCost || 0,
                    isCompleted: existingData.isCompleted || false,
                };
                
                setFormData(prevData => ({ ...prevData, ...combinedData }));
                setIsCompleted(combinedData.isCompleted);

                if (responseStep9.ok) {
                    setStatus('Existing draft loaded successfully.');
                    setMessageType('success');
                } else {
                    setStatus('No existing draft found. Data from previous steps loaded.');
                    setMessageType('warning');
                }
            } catch (error) {
                console.error('Error loading data for Supply Order:', error);
                setStatus('Failed to load data for Step 9: ' + error.message);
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

    const handleItemChange = (index, e) => {
        const { name, value } = e.target;
        const newItems = [...formData.items];
        newItems[index][name] = value;
        setFormData(prevData => ({ ...prevData, items: newItems }));
    };

    const handleSave = async (isCompleting = false) => {
        setIsLoading(true);
        setStatus('');
        setMessageType('');
        try {
            if (!formData.purchaseId || !formData.vendorName || formData.items.length === 0) {
                throw new Error('Required fields are missing.');
            }

            const url = `http://localhost:5000/api/afsupplyorder/${formData.purchaseId}`;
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
            setStatus(isCompleting ? 'Step 9 completed and saved successfully!' : 'Draft saved successfully!');
            setMessageType('success');

            if (isCompleting && responseData.isCompleted) {
                await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ currentStep: 9 }),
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
        
        const displayWorkOrderDate = getDisplayDate(formData.workOrderDate);
        const displayTodayDate = getDisplayDate(getFormattedDate());

        return (
            <div style={commonStyles.previewContent} id="pdf-preview-content">
                {/* Header Section */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', gap: '20px' }}>
                    <img src={logo} alt="Anna University Logo" style={{ height: '70px' }} />
                    <div style={{ textAlign: 'center' }}>
                        <p style={{ fontWeight: 'bold', fontSize: '0.9rem', margin: '0' }}>
                            DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING
                        </p>
                        <p style={{ fontWeight: 'bold', fontSize: '0.9rem', margin: '0' }}>
                            COLLEGE OF ENGINEERING, GUINDY CAMPUS
                        </p>
                        <p style={{ fontWeight: 'bold', fontSize: '0.9rem', margin: '0' }}>
                            ANNA UNIVERSITY, CHENNAI – 600 025.
                        </p>
                    </div>
                </div>
                <hr style={{margin: '1rem 0'}}/>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <p>Dr. S.Valli<br/>Professor & Head</p>
                    <p>Work Order No. {formData.workOrderNo}<br/>Dated : {displayWorkOrderDate}</p>
                </div>
                <p>To<br/>M/s. {formData.vendorName}, <br/>{formData.vendorAddress}</p>
                <p style={{marginTop: '1rem'}}>Sir,</p>
                <p style={{marginTop: '1rem'}}>
                    Sub: DCSE - Purchase of {formData.subject} - Supply order Placed.<br/>
                    Ref: {formData.refDetails} Dated {displayTodayDate} & Negotiation letter No.Nil Dated {displayTodayDate}
                </p>
                <p style={{marginTop: '1rem'}}>
                    Kindly supply the following items to the Department of Computer Science and Engineering and the bill may be sent to the HOD, Department of Computer Science and Engineering, Anna University, Chennai-25.
                </p>
                <table style={commonStyles.previewTable}>
                    <thead>
                        <tr>
                            <th style={commonStyles.previewTableTh}>Sl. No</th>
                            <th style={commonStyles.previewTableTh}>Item Description</th>
                            <th style={commonStyles.previewTableTh}>Quantity</th>
                            <th style={commonStyles.previewTableTh}>Rate Per Unit<br/>Rs.</th>
                            <th style={commonStyles.previewTableTh}>Amount<br/>Rs.</th>
                            <th style={commonStyles.previewTableTh}>Tax</th>
                            <th style={commonStyles.previewTableTh}>Total Cost</th>
                        </tr>
                    </thead>
                    <tbody>
                        {formData.items.map((item, index) => (
                            <tr key={index}>
                                <td style={commonStyles.previewTableTd}>{index + 1}</td>
                                <td style={commonStyles.previewTableTd}>{item.itemDescription}</td>
                                <td style={commonStyles.previewTableTd}>{item.quantity} Nos</td>
                                <td style={commonStyles.previewTableTd}>{(parseFloat(item.ratePerUnit) || 0).toLocaleString('en-IN')}</td>
                                <td style={commonStyles.previewTableTd}>{(parseFloat(item.amount) || 0).toLocaleString('en-IN')}</td>
                                <td style={commonStyles.previewTableTd}>{(parseFloat(item.tax) || 0).toLocaleString('en-IN')}</td>
                                <td style={commonStyles.previewTableTd}>{(parseFloat(item.totalCost) || 0).toLocaleString('en-IN')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div style={{ textAlign: 'right' }}>
                    <p>Total: <b>{formData.totalAmount.toLocaleString('en-IN')}</b></p>
                    <p>Less: Buy back value: <b>(-) {formData.buyBackDetails.amount.toLocaleString('en-IN')}</b></p>
                    <p>Net Total: <b>{formData.netTotal.toLocaleString('en-IN')}</b></p>
                </div>
                <p style={{marginTop: '2rem'}}>
                    Yours faithfully,
                </p>
                <div style={{ textAlign: 'right', marginTop: '2rem' }}>
                    <p style={{ fontWeight: 'bold' }}>HEAD OF THE DEPARTMENT</p>
                </div>
                {/* Terms & Conditions Section */}
                <div style={{ marginTop: '4rem' }}>
                    <h3 style={{ textAlign: 'center', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '1rem' }}>TERMS & CONDITIONS</h3>
                    <ul style={{ listStyleType: 'decimal', paddingLeft: '20px' }}>
                        <li style={{ marginBottom: '1rem' }}>
                            <p style={{ fontWeight: 'bold', margin: 0 }}>The price mentioned in the order is firm and not subject to variation.</p>
                            <ul style={{ listStyleType: 'lower-roman', paddingLeft: '20px' }}>
                                <li>
                                    <p style={{ margin: 0 }}>The price mentioned in is inclusive of all charges unless otherwise agreed to and FOR Destination. TNGST and CST whether applicable should be charged at concessional rate applicable to Educational and research institutions.</p>
                                </li>
                                <li>
                                    <p style={{ margin: 0 }}>The University is authorized to issue Educational form of certificate for concessional TNGST and CST.</p>
                                </li>
                            </ul>
                        </li>
                        <li style={{ marginBottom: '1rem' }}>
                            <p style={{ fontWeight: 'bold', margin: 0 }}>Delivery: Delivery should be made according to the conditions stipulated within four to fifteen days from the date of receipt of Supply order. The order will stand cancelled if the supply is not affected by the due date. The University will not be liable for delivery made beyond the stipulated date without prior concurrence. Goods will be accepted by the Department where the local delivery is beyond 09.00 am and 12.00 noon and 1.30 pm and 4.30 pm.</p>
                        </li>
                        <li style={{ marginBottom: '1rem' }}>
                            <p style={{ fontWeight: 'bold', margin: 0 }}>Liquidated damages clause: Failure to supply the Equipment within the stipulated period shall entitle Anna University for the imposition of penalty without assigning any reasons @ 0.5% (half percent) of the total order value of the equipment / item covered in order, as penalty per day subject to a maximum of 5% (five percent) unless extension is obtained in writing from the Registrar, Anna University on valid ground before expiry of delivery period.</p>
                        </li>
                        <li style={{ marginBottom: '1rem' }}>
                            <p style={{ fontWeight: 'bold', margin: 0 }}>Advice of Despatch: A dispatch advice should be sent to the H.O.D., Department of Computer Science and Engineering, College of Engineering, Anna University showing the details of items dispatched, mode of dispatch, R.R. no and date etc. Packing details / D.C. bearing the Purchase Order No. and Date should accompany the goods.</p>
                        </li>
                        <li style={{ marginBottom: '1rem' }}>
                            <p style={{ fontWeight: 'bold', margin: 0 }}>A copy of the Delivery Challan should be sent to the Asst. Registrar,. Purchase and Printing, Anna University immediately after delivery of the goods to the Department.</p>
                        </li>
                        <li style={{ marginBottom: '1rem' }}>
                            <p style={{ fontWeight: 'bold', margin: 0 }}>Insurance: The responsibility for insuring the goods will be that of the supplier.</p>
                        </li>
                        <li style={{ marginBottom: '1rem' }}>
                            <p style={{ fontWeight: 'bold', margin: 0 }}>Acceptance of Goods: Goods will be subjected to the inspection on receipt and will be accepted only if they comply with the requirements of this University. The supplier will be responsible for replacement of the defective goods without any charge whatsoever. The goods, if not accepted, by this University on inspection should be taken back by the supplier at his own risk and expense within 15 days from the date of receipt of inspection report. Otherwise it will be returned to the supplier at his own risk and expense.</p>
                        </li>
                        <li style={{ marginBottom: '1rem' }}>
                            <p style={{ fontWeight: 'bold', margin: 0 }}>Discrepancy: Shortage or external damages that are prima facie due to defective packing will be intimated to the supplier within 14 days of receipt of goods. Internal defects, damage or shortage of any integral part which cannot ordinarily be detected; on the superficial visual examination will be intimated within 2 months from the date of receipt of goods. In either case the shortage or damages should be made good and defective materials replaced by the supplier free of cost.</p>
                        </li>
                        <li style={{ marginBottom: '1rem' }}>
                            <p style={{ fontWeight: 'bold', margin: 0 }}>Test Certificate: A certificate from the manufacturer detailing the composition of materials and the nature of the tests conducted at the workshop should be furnished.</p>
                        </li>
                        <li style={{ marginBottom: '1rem' }}>
                            <p style={{ fontWeight: 'bold', margin: 0 }}>Literature: One set of technical literature, catalogues, instruction books, spare parts lists etc. should be supplied free of cost.</p>
                        </li>
                        <li style={{ marginBottom: '1rem' }}>
                            <p style={{ fontWeight: 'bold', margin: 0 }}>Risk and Expense: If the delivery is not made by the date specified in the Purchase Order or extended date this Purchase Order is liable for cancellation without any notice.</p>
                        </li>
                    </ul>
                </div>

                {/* Order Acceptance Section */}
                <div style={{ marginTop: '4rem' }}>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ fontWeight: 'bold', margin: '0' }}>HEAD OF THE DEPARTMENT</p>
                    </div>
                    <hr style={{margin: '1rem 0'}}/>
                    <h3 style={{ textAlign: 'center', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '1rem' }}>ORDER ACCEPTANCE</h3>
                    <p style={{ margin: 0 }}>Ref:</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px 20px', marginLeft: '20px' }}>
                        <p style={{ margin: 0 }}>1. Our Quotation No............................</p>
                        <p style={{ margin: 0 }}>Dated: {getDisplayDate(getFormattedDate())}</p>
                        <p style={{ margin: 0 }}>2. Our subsequent letter No................</p>
                        <p style={{ margin: 0 }}>Dated: {getDisplayDate(getFormattedDate())}</p>
                        <p style={{ margin: 0 }}>3. Your Purchase Order No…………...</p>
                        <p style={{ margin: 0 }}>Dated: {getDisplayDate(getFormattedDate())}</p>
                    </div>
                    <p style={{ marginTop: '1rem' }}>
                        We are pleased to accept your order cited under the terms and conditions stipulated therein. We undertake to supply the goods as per your order within the stipulated delivery time.
                    </p>
                </div>

            </div>
        );
    };

    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Supply Order (Step 9)</h1>
            {status && <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>{status}</div>}
            <div style={commonStyles.formSection}>
                <h2 className="text-xl font-semibold text-blue-300 mb-4">Supply Order Details</h2>
                {isLoading ? (
                    <p>Loading form data...</p>
                ) : (
                    <>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Work Order No.</label>
                            <input type="text" name="workOrderNo" value={formData.workOrderNo} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Work Order Date</label>
                            <input type="date" name="workOrderDate" value={formData.workOrderDate} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <div style={commonStyles.formGroup}>
                            <label style={commonStyles.label}>Reference Details (e.g., EPS|CKP|NOV|2312)</label>
                            <input type="text" name="refDetails" value={formData.refDetails} onChange={handleChange} style={commonStyles.input} />
                        </div>
                        <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Items to Supply</h3>
                        {formData.items.map((item, index) => (
                             <div key={index} style={{border: '1px solid #415A77', padding: '1rem', marginBottom: '1rem'}}>
                                 <p style={{fontWeight: 'bold', fontSize: '1rem'}}>Item {item.itemName}</p>
                                 <div style={commonStyles.formGroup}>
                                     <label style={commonStyles.label}>Quantity</label>
                                     <input type="text" name="quantity" value={item.quantity} onChange={e => {
                                         const newItems = [...formData.items];
                                         const newQuantity = e.target.value;
                                         newItems[index].quantity = newQuantity;
                                         newItems[index].amount = (parseFloat(newItems[index].ratePerUnit) || 0) * parseInt(newQuantity) || 0;
                                         setFormData(prev => ({ ...prev, items: newItems }));
                                     }} style={commonStyles.input} />
                                 </div>
                                 <div style={commonStyles.formGroup}>
                                     <label style={commonStyles.label}>Rate Per Unit</label>
                                     <input type="number" name="ratePerUnit" value={item.ratePerUnit} onChange={e => {
                                         const newItems = [...formData.items];
                                         const newRate = parseFloat(e.target.value) || 0;
                                         newItems[index].ratePerUnit = newRate;
                                         newItems[index].amount = newRate * parseInt(item.quantity) || 0;
                                         setFormData(prev => ({ ...prev, items: newItems }));
                                     }} style={commonStyles.input} />
                                 </div>
                                 <div style={commonStyles.formGroup}>
                                     <label style={commonStyles.label}>Amount</label>
                                     <input type="number" value={item.amount} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
                                 </div>
                                 <div style={commonStyles.formGroup}>
                                     <label style={commonStyles.label}>Tax</label>
                                     <input type="number" name="tax" value={item.tax} onChange={e => {
                                         const newItems = [...formData.items];
                                         newItems[index].tax = parseFloat(e.target.value) || 0;
                                         setFormData(prev => ({ ...prev, items: newItems }));
                                     }} style={commonStyles.input} />
                                 </div>
                                 <div style={commonStyles.formGroup}>
                                     <label style={commonStyles.label}>Total Cost</label>
                                     <input type="number" name="totalCost" value={item.totalCost} onChange={e => {
                                         const newItems = [...formData.items];
                                         newItems[index].totalCost = parseFloat(e.target.value) || 0;
                                         setFormData(prev => ({ ...prev, items: newItems }));
                                     }} style={commonStyles.input} />
                                 </div>
                             </div>
                        ))}
                    </>
                )}
            </div>
            <div style={commonStyles.buttonContainer}>
                <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>
                <button onClick={() => generatePdf(`${formData.purchaseId}-supply-order.pdf`)} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Generate & Download PDF</button>
                <button onClick={() => handleSave(false)} disabled={isLoading} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}>Save Draft</button>
                <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}) }}>
                    {isCompleted ? 'Step 9 Completed' : 'Complete Step 9'}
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

export default AfSupplyOrder;