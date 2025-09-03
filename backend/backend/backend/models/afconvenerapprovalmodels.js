const mongoose = require('mongoose');

const approvalItemSchema = new mongoose.Schema({
  slNo: { type: Number, required: true },
  itemDescription: { type: String, required: true },
  location: { type: String, required: true },
  basicPrice: { type: Number, required: true },
  quantity: { type: Number, required: true },
  totalBasicPrice: { type: Number, required: true },
  gstValue: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
});

const approvalSignatureSchema = new mongoose.Schema({
  name: { type: String, required: true },
  designation: { type: String, required: false },
  department: { type: String, required: false }
});

const afConvenerApprovalSchema = new mongoose.Schema({
  purchaseId: { type: String, required: true, unique: true },
  refNo: { type: String, required: true },
  date: { type: String, required: true },
  subject: { type: String, required: true },
  background: { type: String, required: true },
  vendor: { type: String, required: false }, // This was added previously, correct
  items: { type: [approvalItemSchema], default: [] },
  buyBackScheme: { type: Boolean, default: false },
  // MODIFIED: Changed from costEstimate to approximateCost to match frontend
  approximateCost: { type: Number, required: false }, 
  signatures: { type: [approvalSignatureSchema], default: [] },
  approvalStatus: { type: String, default: 'PENDING' },
  createdAt: { type: Date, default: Date.now }
});

const AfConvenerApproval = mongoose.model('AfConvenerApproval', afConvenerApprovalSchema);

module.exports = AfConvenerApproval;
