import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import NewPurchaseForm from './AFNewPurchaseForm';
import PurchaseDetails from './AFPurchaseDetails';
import AlreadyPurchasedPage from './AlreadyPurchasedPage';

// We will NOT use CompletedPurchaseDetails anymore.

const steps = [
    'Minutes of Technical Committee Meeting', 'Convener Committee Approval', 'Enquiry', 'Comparative Statement',
    'Meeting Intimation', 'Minutes (Purchase Committee)', 'Audit Remark', 'Claim Bill', 'Supply Order',
    'Sanction', 'Stock Entry', 'Abstract', 'Claim Bill', 'Post Audit'
];

function AboveFiveLakhsManagement() {
    const navigate = useNavigate();
    const [activeView, setActiveView] = useState('menu');
    const [underProcessingList, setUnderProcessingList] = useState([]);
    const [completedPurchasesList, setCompletedPurchasesList] = useState([]);
    const [selectedPurchase, setSelectedPurchase] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchPurchases = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:5000/api/purchases');
            if (!response.ok) throw new Error('Failed to fetch purchases.');
            const data = await response.json();
            
            const underProcess = data.filter(p => p.status !== 'COMPLETED');
            const completed = data.filter(p => p.status === 'COMPLETED');

            setUnderProcessingList(underProcess);
            setCompletedPurchasesList(completed);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (activeView === 'menu' || activeView === 'underProcessing' || activeView === 'alreadyPurchased') {
            fetchPurchases();
        }
    }, [fetchPurchases, activeView]);

    // --- ADDED BACK: The style objects for the cards and icons ---
    const baseCardStyle = {
        width: '300px',
        height: '250px',
        backgroundColor: '#162E4D',
        borderRadius: '1.2rem',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
        border: '2px solid transparent',
        color: 'white',
        padding: '2rem',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
    };

    const iconStyle = {
        width: '60px',
        height: '60px',
        marginBottom: '1rem',
        color: '#3A8DFF',
    };

    // --- ADDED BACK: The hover effect function for animations ---
    const hoverEffect = (e, enter) => {
        const target = e.currentTarget;
        if (enter) {
            target.style.transform = 'translateY(-10px) scale(1.03)';
            target.style.boxShadow = '0 25px 50px rgba(58, 141, 255, 0.5)';
            target.style.borderColor = '#3A8DFF';
        } else {
            target.style.transform = 'translateY(0) scale(1)';
            target.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.6)';
            target.style.borderColor = 'transparent';
        }
    };

    const handleNewPurchase = async (purchaseData) => {
         try {
            const response = await fetch('http://localhost:5000/api/purchases', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...purchaseData, purchaseCategory: 'Above5Lakhs' }), 
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to create new purchase.');
            }
            await fetchPurchases(); 
            setActiveView('underProcessing');
        } catch (err) {
            alert(err.message);
        }
    };

    const handleViewPurchase = (purchase) => {
        setSelectedPurchase(purchase);
        setActiveView('viewDetails');
    };
    
    const handleDeletePurchase = async (purchaseId) => {
        if (window.confirm("Are you sure you want to delete this purchase?")) {
            try {
                const response = await fetch(`http://localhost:5000/api/purchases/${purchaseId}`, { method: 'DELETE' });
                if (!response.ok) throw new Error('Failed to delete purchase.');
                await fetchPurchases();
                // After deleting, stay on the current list view
                setActiveView(activeView);
            } catch (err) {
                alert(err.message);
            }
        }
    };

    const handleStepChange = async (newStep, purchaseId) => {
        try {
            const response = await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ currentStep: newStep }),
            });
            if (!response.ok) throw new Error('Failed to update step.');
            
            const updatedPurchase = await response.json();
            setUnderProcessingList(prevList =>
                prevList.map(p => (p.purchaseId === updatedPurchase.purchaseId ? updatedPurchase : p))
            );
            setSelectedPurchase(updatedPurchase);
        } catch (err) {
            alert(err.message);
        }
    };

    const handlePurchaseCompleted = async () => {
        await fetchPurchases(); 
        setActiveView('alreadyPurchased');
    };

    const renderContent = () => {
        if (activeView === 'startPurchase') {
            return <NewPurchaseForm onNewPurchase={handleNewPurchase} onBack={() => setActiveView('menu')} />;
        }

        if (activeView === 'underProcessing') {
            if (isLoading) return <p style={{ textAlign: 'center' }}>Loading purchases...</p>;
            if (error) return <p style={{ textAlign: 'center', color: 'red' }}>Error: {error}</p>;
            return (
                <div style={styles.underProcessingContainer}>
                    <button onClick={() => setActiveView('menu')} style={styles.backButton}>&larr; Back</button>
                    <h2 style={styles.underProcessHeader}>Under Process (Above 5 Lakhs)</h2>
                    {underProcessingList.length > 0 ? (
                        underProcessingList.map((purchase) => (
                            <div key={purchase.purchaseId} style={styles.underProcessingCard}>
                                <div style={styles.cardHeader}><h3 style={styles.cardTitle}>{purchase.itemName}</h3></div>
                                <div style={styles.cardBody}>
                                    <p><strong>Purchase ID:</strong> {purchase.purchaseId}</p>
                                    <p><strong>Estimated Cost:</strong> ₹{purchase.estimatedCost.toLocaleString('en-IN')}</p>
                                    <p><strong>Current Step:</strong> {purchase.currentStep} / {steps.length} - {steps[purchase.currentStep - 1] || 'Unknown'}</p>
                                    <p><strong>Status:</strong> {purchase.status}</p>
                                </div>
                                <div style={styles.cardFooter}>
                                    <button style={styles.viewButton} onClick={() => handleViewPurchase(purchase)}>View</button>
                                    <button style={styles.deleteButton} onClick={() => handleDeletePurchase(purchase.purchaseId)}>Delete</button>
                                </div>
                            </div>
                        ))
                    ) : <p style={{textAlign: 'center'}}>No purchases are currently under processing.</p>}
                </div>
            );
        }

        if (activeView === 'alreadyPurchased') {
            return (
                <AlreadyPurchasedPage
                    completedPurchases={completedPurchasesList}
                    onBack={() => setActiveView('menu')}
                    onViewDetails={handleViewPurchase}
                    onDeletePurchase={handleDeletePurchase}
                />
            );
        }

        if (activeView === 'viewDetails' && selectedPurchase) {
            return (
                <PurchaseDetails
                    purchase={selectedPurchase}
                    onBackToDashboard={() => {
                        selectedPurchase.status === 'COMPLETED' ? setActiveView('alreadyPurchased') : setActiveView('underProcessing');
                    }}
                    onStepChange={handleStepChange}
                    onPurchaseCompleted={handlePurchaseCompleted}
                />
            );
        }

        return (
            <div style={styles.cardsContainer}>
                {/* ADDED BACK: onMouseEnter and onMouseLeave for the animation */}
                <div style={baseCardStyle} onMouseEnter={(e) => hoverEffect(e, true)} onMouseLeave={(e) => hoverEffect(e, false)} onClick={() => setActiveView('startPurchase')}>
                    <svg xmlns="http://www.w3.org/2000/svg" style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
                    <h3 style={styles.cardTitle}>Start New Purchase</h3>
                </div>
                <div style={baseCardStyle} onMouseEnter={(e) => hoverEffect(e, true)} onMouseLeave={(e) => hoverEffect(e, false)} onClick={() => setActiveView('underProcessing')}>
                    <svg xmlns="http://www.w3.org/2000/svg" style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                    <h3 style={styles.cardTitle}>Under Processing</h3>
                </div>
                <div style={baseCardStyle} onMouseEnter={(e) => hoverEffect(e, true)} onMouseLeave={(e) => hoverEffect(e, false)} onClick={() => setActiveView('alreadyPurchased')}>
                    <svg xmlns="http://www.w3.org/2000/svg" style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path><path d="M12 12l-2-2 2-2"></path><path d="M12 18l-2-2 2-2"></path></svg>
                    <h3 style={styles.cardTitle}>Already Purchased</h3>
                </div>
            </div>
        );
    };

    return (
        <div style={styles.page}>
            <button onClick={() => navigate('/admin-dashboard')} style={styles.goBackButton}>&lt; Go Back</button>
            <h1 style={styles.header}>Above 5 Lakhs Purchase Management</h1>
            {renderContent()}
        </div>
    );
}

// --- ADDED BACK: The full styles object from your original file ---
const styles = {
    page: { minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '4rem', color: 'white', position: 'relative', background: `linear-gradient(135deg, #0D1B2A 0%, #1B2A47 60%, #415A77 100%)`},
    goBackButton: { position: 'absolute', top: '25px', left: '30px', padding: '10px 20px', fontSize: '1rem', backgroundColor: '#3A8DFF', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer'},
    header: { fontSize: '3.5rem', fontWeight: '800', marginBottom: '3.5rem', color: '#E0EFFF' },
    cardsContainer: { display: 'flex', gap: '3rem', flexWrap: 'wrap', justifyContent: 'center' },
    cardTitle: { fontSize: '1.8rem', fontWeight: '700', marginBottom: '1rem' },
    underProcessingContainer: { padding: '2rem 3rem', backgroundColor: '#0D1B2A', borderRadius: '1.2rem', width: '90%', maxWidth: '900px', margin: 'auto', position: 'relative' },
    backButton: { position: 'absolute', top: '20px', left: '20px', padding: '8px 16px', fontSize: '0.9rem', backgroundColor: '#2c4a75', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' },
    underProcessHeader: { textAlign: 'center', fontSize: '2rem', fontWeight: '600', marginBottom: '2rem' },
    underProcessingCardsContainer: { display: 'flex', flexDirection: 'column', gap: '20px' },
    underProcessingCard: { padding: '20px', backgroundColor: '#162E4D', borderRadius: '1rem', border: '1px solid #415A77' },
    cardHeader: { borderBottom: '1px solid #415A77', paddingBottom: '10px', marginBottom: '10px' },
    cardBody: { fontSize: '0.9rem', lineHeight: '1.5rem' },
    cardFooter: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' },
    viewButton: { padding: '8px 16px', borderRadius: '6px', border: 'none', color: 'white', backgroundColor: '#3A8DFF', cursor: 'pointer' },
    deleteButton: { padding: '8px 16px', borderRadius: '6px', border: 'none', color: 'white', backgroundColor: '#DC3545', cursor: 'pointer' },
};

export default AboveFiveLakhsManagement;