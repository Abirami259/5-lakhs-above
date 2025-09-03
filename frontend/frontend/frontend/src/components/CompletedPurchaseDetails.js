import React from 'react';

const commonStyles = {
    container: {
        backgroundColor: '#0D1B2A',
        color: '#E0E1DD',
        minHeight: '100vh',
        padding: '2rem',
        fontFamily: 'sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
    },
    header: {
        color: '#3A8DFF',
        textAlign: 'center',
        marginBottom: '2rem',
    },
    detailsContainer: {
        backgroundColor: '#162E4D',
        padding: '2rem',
        borderRadius: '1.2rem',
        boxShadow: '0 5px 15px rgba(0,0,0,0.4)',
        marginBottom: '2rem',
        maxWidth: '800px',
        margin: '0 auto',
        width: '100%',
    },
    detailItem: {
        marginBottom: '1rem',
        fontSize: '1rem',
        lineHeight: '1.5',
    },
    detailLabel: {
        fontWeight: 'bold',
        color: '#E0E1DD',
        marginRight: '0.5rem',
    },
    detailValue: {
        color: '#B0C4DE',
    },
    buttonContainer: {
        display: 'flex',
        justifyContent: 'center',
        gap: '1rem',
        marginTop: '2rem',
    },
    button: {
        padding: '0.75rem 1.5rem',
        borderRadius: '0.5rem',
        border: 'none',
        cursor: 'pointer',
        fontWeight: 'bold',
        transition: 'background-color 0.3s ease, transform 0.1s ease',
    },
    backButton: {
        backgroundColor: '#415A77',
        color: '#E0E1DD',
    },
};

function CompletedPurchaseDetails({ purchase, onBackToList }) {
    if (!purchase) {
        return (
            <div style={commonStyles.container}>
                <h1 style={commonStyles.header}>Purchase Details</h1>
                <p style={{ textAlign: 'center', color: commonStyles.error.color }}>No purchase selected for details.</p>
                <div style={commonStyles.buttonContainer}>
                    <button onClick={onBackToList} style={{ ...commonStyles.button, ...commonStyles.backButton }}>
                        Back to List
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={commonStyles.container}>
            <h1 style={commonStyles.header}>Purchase Completed!</h1>
            <div style={commonStyles.detailsContainer}>
                <h2 style={{ color: '#3A8DFF', textAlign: 'center', marginBottom: '1.5rem' }}>Sanction Details for Purchase ID: <span style={{ fontWeight: 'normal', color: commonStyles.detailValue.color }}>{purchase.purchaseId}</span></h2>
                
                <p style={commonStyles.detailItem}><span style={commonStyles.detailLabel}>Procs. No.:</span> {purchase.procsNo || 'N/A'}</p>
                <p style={commonStyles.detailItem}><span style={commonStyles.detailLabel}>Dated:</span> {purchase.procsDate || 'N/A'}</p>
                <p style={commonStyles.detailItem}><span style={commonStyles.detailLabel}>Subject:</span> {purchase.subject || 'N/A'}</p>
                <p style={commonStyles.detailItem}><span style={commonStyles.detailLabel}>Total Sanctioned Amount:</span> Rs. {purchase.totalSanctionedAmount ? purchase.totalSanctionedAmount.toLocaleString('en-IN') : 'N/A'}/-</p>
                <p style={commonStyles.detailItem}><span style={commonStyles.detailLabel}>Vendor Name:</span> {purchase.vendorName || 'N/A'}</p>
                <p style={commonStyles.detailItem}><span style={commonStyles.detailLabel}>Head of Account:</span> {purchase.headOfAccount || 'N/A'}</p>
                <p style={commonStyles.detailItem}><span style={commonStyles.detailLabel}>Budget Allotment:</span> Rs. {purchase.budgetAllotment ? purchase.budgetAllotment.toLocaleString('en-IN') : 'N/A'}/-</p>
                <p style={commonStyles.detailItem}><span style={commonStyles.detailLabel}>Amount Incurred:</span> Rs. {purchase.amountIncurred ? purchase.amountIncurred.toLocaleString('en-IN') : 'N/A'}/-</p>
                <p style={commonStyles.detailItem}><span style={commonStyles.detailLabel}>Balance Amount:</span> Rs. {purchase.balanceAmount ? purchase.balanceAmount.toLocaleString('en-IN') : 'N/A'}/-</p>
                <p style={commonStyles.detailItem}><span style={commonStyles.detailLabel}>Sanction Register Sl. No.:</span> {purchase.sanctionRegisterSlNo || 'N/A'}</p>
                <p style={commonStyles.detailItem}><span style={commonStyles.detailLabel}>Sanction Register Page No.:</span> {purchase.sanctionRegisterPageNo || 'N/A'}</p>
                <p style={commonStyles.detailItem}><span style={commonStyles.detailLabel}>Sanction Register Year:</span> {purchase.sanctionRegisterYear || 'N/A'}</p>

                <div style={commonStyles.buttonContainer}>
                    <button onClick={onBackToList} style={{ ...commonStyles.button, ...commonStyles.backButton }}>
                        Close Details
                    </button>
                </div>
            </div>
        </div>
    );
}

export default CompletedPurchaseDetails;
