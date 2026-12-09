import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { PLANT_CATEGORIES, FIELD_LIMITS, type PlantCategory } from '@/lib/validation';
import {
  DEFAULT_COUNTRY_CODE,
  DEFAULT_TIMEZONE,
  USER_STATUSES,
  type UserStatus,
} from '@/server/config/constants';

export interface IUser extends Document {
  name: string;
  email: string;
  phone: string;
  countryCode: string;
  timezone: string;
  city?: string;
  pincode?: string;
  latestPlantCategory?: PlantCategory;
  latestMonthlyBill?: number;
  submissionCount: number;
  lastSubmittedAt: Date;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: FIELD_LIMITS.nameMin,
      maxlength: FIELD_LIMITS.nameMax,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: FIELD_LIMITS.emailMax,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: /^[6-9]\d{9}$/,
    },
    countryCode: {
      type: String,
      required: true,
      trim: true,
      default: DEFAULT_COUNTRY_CODE,
    },
    timezone: {
      type: String,
      required: true,
      trim: true,
      default: DEFAULT_TIMEZONE,
    },
    city: {
      type: String,
      required: false,
      trim: true,
      minlength: FIELD_LIMITS.cityMin,
      maxlength: FIELD_LIMITS.cityMax,
    },
    pincode: {
      type: String,
      required: false,
      trim: true,
      match: /^[1-9]\d{5}$/,
    },
    latestPlantCategory: {
      type: String,
      required: false,
      enum: PLANT_CATEGORIES,
    },
    latestMonthlyBill: {
      type: Number,
      required: false,
      min: 0,
    },
    submissionCount: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },
    lastSubmittedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    status: {
      type: String,
      enum: USER_STATUSES,
      default: 'ACTIVE',
    },
  },
  {
    timestamps: true,
    autoIndex: process.env.NODE_ENV !== 'production',
  },
);

UserSchema.index({ createdAt: -1 });
UserSchema.index({ lastSubmittedAt: -1 });
UserSchema.index({ pincode: 1 }, { sparse: true });
UserSchema.index({ city: 1 }, { sparse: true });

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
