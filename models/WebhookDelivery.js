import mongoose from 'mongoose';
const WebhookDeliverySchema = new mongoose.Schema({ deliveryId: { type: String, required: true, unique: true }, event: String }, { timestamps: true });
export default mongoose.models.WebhookDelivery || mongoose.model('WebhookDelivery', WebhookDeliverySchema);
