// server.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');

// Import the route files
const purchaseRoutes = require('./routes/afpurchase.routes');
const afMinutesMeetingRoutes = require('./routes/afminutesmeetingroutes');
const afConvenerApprovalRoutes = require('./routes/afconvenerapprovalroutes');
const hodStep2ApprovalRoutes = require('./routes/afhodStep2ApprovalRoutes');
const afEnquiryFormRoutes = require('./routes/afenquiryformroutes');
const afComparativeStatementRoutes = require('./routes/afcomparativestatementroutes');
const afMeetingIntimationRoutes = require('./routes/afmeetingintimationroutes');
const afMinutesGeneralRoutes = require('./routes/afminutesgeneralroutes');
const afAuditRemarkRoutes = require('./routes/afauditremarkroutes'); 
const afClaimBillRoutes = require('./routes/afclaimbillroutes'); 
const afSupplyOrderRoutes = require('./routes/afsupplyorderroutes'); 
const afSanctionRoutes = require('./routes/afsanctionroutes');
const afStackEntryRoutes = require('./routes/afstackentryroutes');
const afAbstractRoutes = require('./routes/afabstractroutes');
const afClaimBillRoutes_Step13 = require('./routes/afclaimbillroutes_step13');
const afStep14Routes = require('./routes/afstep14routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection - Best practice with async/await
// Removed deprecated options and added more robust error handling
const dbURI = 'mongodb://127.0.0.1:27017/Afpurchase-portal';

const connectDB = async () => {
    try {
        await mongoose.connect(dbURI);
        console.log('✅ MongoDB connected successfully!');
    } catch (err) {
        console.error('❌ MongoDB connection error:', err.message);
        console.log('Please ensure your MongoDB server is running and the connection URI is correct.');
        // Exit the process if the database connection fails
        process.exit(1);
    }
};

// User schema and model
const userSchema = new mongoose.Schema({
    username: String,
    password: String,
    role: String, // 'hod' or 'admin'
});
const User = mongoose.model('User', userSchema);

// Seed default HOD user only after a successful database connection
async function createHODUser() {
    try {
        const existingUser = await User.findOne({ username: 'dcse', role: 'hod' });
        if (!existingUser) {
            const hashedPassword = await bcrypt.hash('dcse@123', 10);
            const user = new User({ username: 'dcse', password: hashedPassword, role: 'hod' });
            await user.save();
            console.log('✅ Default HOD user created');
        } else {
            console.log('Default HOD user already exists.');
        }
    } catch (err) {
        console.error('❌ Error creating HOD user:', err);
    }
}

// ========================= HOD Login =========================
app.post('/api/hod-login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username, role: 'hod' });
        if (!user) return res.status(401).json({ message: 'Invalid username' });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid password' });
        res.status(200).json({ message: 'Login successful' });
    } catch (err) {
        console.error('HOD login error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// ========================= Admin Register =========================
app.post('/api/admin-register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const existingAdmin = await User.findOne({ username, role: 'admin' });
        if (existingAdmin) return res.status(400).json({ message: 'Admin already exists' });
        const hashedPassword = await bcrypt.hash(password, 10);
        const newAdmin = new User({ username, password: hashedPassword, role: 'admin' });
        await newAdmin.save();
        res.status(201).json({ message: 'Admin registered successfully' });
    } catch (err) {
        console.error('Admin register error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// ========================= Admin Login =========================
app.post('/api/admin-login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const admin = await User.findOne({ username, role: 'admin' });
        if (!admin) return res.status(401).json({ message: 'Invalid username' });
        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid password' });
        res.status(200).json({ message: 'Login successful' });
    } catch (err) {
        console.error('Admin login error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Use the purchase routes for the /api/purchases endpoint
app.use('/api/purchases', purchaseRoutes);
app.use('/api/afminutesmeeting', afMinutesMeetingRoutes);
app.use('/api/afconvenerapproval', afConvenerApprovalRoutes);
app.use('/api/hod', hodStep2ApprovalRoutes);
app.use('/api/afenquiryform', afEnquiryFormRoutes);
app.use('/api/afcomparativestatement', afComparativeStatementRoutes);
app.use('/api/afmeetingintimation', afMeetingIntimationRoutes);
app.use('/api/afminutesgeneral', afMinutesGeneralRoutes);
app.use('/api/afauditremark', afAuditRemarkRoutes); 
app.use('/api/afclaimbill', afClaimBillRoutes); 
app.use('/api/afsupplyorder', afSupplyOrderRoutes); 
app.use('/api/afsanction', afSanctionRoutes); 
app.use('/api/afstackentry', afStackEntryRoutes);
app.use('/api/afabstract', afAbstractRoutes);
app.use('/api/afclaimbill_step13', afClaimBillRoutes_Step13);
app.use('/api/afstep14', afStep14Routes);
// ========================= Server Start =========================

// Connect to the database and then start the server
(async () => {
    await connectDB();
    await createHODUser();
    app.listen(PORT, () => {
        console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
})();