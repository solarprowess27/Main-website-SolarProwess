import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { FIELD_LIMITS, PLANT_CATEGORIES, type PlantCategory } from '@/lib/validation';

export interface ISolarLead extends Document {
  userId: mongoose.Types.ObjectId;
  idempotencyKey?: string;
  // Quote Modal ("Get a quote for your roof.")
  monthlyBill?: number;
  // Lead Enquiry ("Request Your Free Solar Quote")
  plantCategory?: PlantCategory;
  requirementDetails?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SolarLeadSchema = new Schema<ISolarLead>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
      index: true,
    },
    idempotencyKey: {
      type: String,
      required: false,
      trim: true,
      maxlength: 64,
    },
    monthlyBill: {
      type: Number,
      required: false,
      min: 0,
    },
    plantCategory: {
      type: String,
      required: false,
      enum: PLANT_CATEGORIES,
    },
    requirementDetails: {
      type: String,
      required: false,
      trim: true,
      minlength: FIELD_LIMITS.detailsMin,
      maxlength: FIELD_LIMITS.detailsMax,
    },
  },
  {
    timestamps: true,
    autoIndex: process.env.NODE_ENV !== 'production',
  },
);

SolarLeadSchema.index({ createdAt: -1 });
SolarLeadSchema.index({ userId: 1, createdAt: -1 });
SolarLeadSchema.index({ plantCategory: 1, createdAt: -1 }, { sparse: true });
SolarLeadSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });

const SolarLead: Model<ISolarLead> =
  mongoose.models.SolarLead ||
  mongoose.model<ISolarLead>('SolarLead', SolarLeadSchema, 'solar_leads');

export default SolarLead;
