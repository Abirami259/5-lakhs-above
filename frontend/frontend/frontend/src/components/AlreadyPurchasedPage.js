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
    listContainer: {
        backgroundColor: '#162E4D',
        padding: '2rem',
        borderRadius: '1.2rem',
        boxShadow: '0 5px 15px rgba(0,0,0,0.4)',
        marginBottom: '2rem',
        maxWidth: '950px',
        margin: '0 auto',
        width: '100%',
    },
    purchaseCard: {
        backgroundColor: '#0D1B2A',
        padding: '1.5rem',
        borderRadius: '0.8rem',
        marginBottom: '1rem',
        border: '1px solid #415A77',
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
    },
    cardHeader: {
        fontSize: '1.2rem',
        fontWeight: 'bold',
        color: '#E0E1DD',
        borderBottom: '1px solid #415A77',
        paddingBottom: '0.5rem',
        marginBottom: '0.5rem',
        textAlign: 'left',
    },
    cardDetail: {
        fontSize: '1rem',
        color: '#B0C4DE',
        textAlign: 'left',
        margin: '0',
    },
    buttonContainer: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '1rem',
        marginTop: '1rem',
    },
    button: {
        padding: '0.6rem 1.2rem',
        borderRadius: '0.5rem',
        border: 'none',
        cursor: 'pointer',
        fontWeight: 'bold',
        transition: 'background-color 0.3s ease, transform 0.1s ease',
    },
    viewButton: {
        backgroundColor: '#3A8DFF',
        color: '#FFFFFF',
    },
    backButton: {
        padding: '10px 20px',
        fontSize: '1rem',
        backgroundColor: '#3A8DFF',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
        marginBottom: '2rem',
        alignSelf: 'flex-start',
    },
};

// The 'onDeletePurchase' prop is now removed from here
function AlreadyPurchasedPage({ completedPurchases, onBack, onViewDetails }) {
    return (
        <div style={commonStyles.container}>
            <button onClick={onBack} style={{ ...commonStyles.button, ...commonStyles.backButton }}>
                &larr; Back to Options
            </button>
            <h1 style={commonStyles.header}>Already Purchased Items</h1>
            <div style={commonStyles.listContainer}>
                {completedPurchases && completedPurchases.length > 0 ? (
                    completedPurchases.map((purchase) => (
                        <div key={purchase.purchaseId} style={commonStyles.purchaseCard}>
                            <div style={commonStyles.cardHeader}>
                                {purchase.itemName || 'Product Name N/A'} ({purchase.isBuyBack ? 'Buy Back' : 'New'})
                            </div>
                            <p style={commonStyles.cardDetail}>
                                <strong>Purchase ID:</strong> {purchase.purchaseId}
                            </p>
                            <p style={commonStyles.cardDetail}>
                                <strong>Estimated Cost:</strong> ₹{purchase.estimatedCost ? purchase.estimatedCost.toLocaleString('en-IN') : 'N/A'}
                            </p>
                            <p style={commonStyles.cardDetail}>
                                <strong>Requested By:</strong> {purchase.requestedBy || 'N/A'}
                            </p>
                            <p style={commonStyles.cardDetail}>
                                <strong>Current Step:</strong> {purchase.currentStep || 'N/A'} / 14 - {purchase.workflowStage || 'Completed'}
                            </p>
                            <p style={commonStyles.cardDetail}>
                                <strong>Status:</strong> {purchase.status || 'N/A'}
                            </p>
                            <div style={commonStyles.buttonContainer}>
                                {/* --- THE DELETE BUTTON HAS BEEN REMOVED --- */}
                                <button
                                    onClick={() => onViewDetails(purchase)}
                                    style={{ ...commonStyles.button, ...commonStyles.viewButton }}
                                >
                                    View
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <p style={{ textAlign: 'center', color: '#B0C4DE' }}>No completed purchases found.</p>
                )}
            </div>
        </div>
    );
}

export default AlreadyPurchasedPage;