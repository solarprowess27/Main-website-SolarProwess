import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { UTM_MAX_VALUE_LENGTH } from '@/lib/attribution';
import { DEFAULT_ROUTE } from '@/server/config/constants';

export interface IUtmCampaign extends Document {
  userId: mongoose.Types.ObjectId;
  leadId: mongoose.Types.ObjectId;
  route: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  platform?: string;
  gclid?: string;
  fbclid?: string;
  fbp?: string;
  fbc?: string;
  matchtype?: string;
  network?: string;
  device?: string;
  keyword?: string;
  placement?: string;
  campaignid?: string;
  adgroupid?: string;
  clientIp?: string;
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;
}

const utmFieldSpec = {
  type: String,
  required: false,
  trim: true,
  maxlength: UTM_MAX_VALUE_LENGTH,
};

const optionalMetadataFieldSpec = {
  type: String,
  required: false,
  trim: true,
  maxlength: 256,
};

const UtmCampaignSchema = new Schema<IUtmCampaign>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
      index: true,
    },
    leadId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'SolarLead',
      unique: true,
    },
    route: {
      type: String,
      required: true,
      trim: true,
      default: DEFAULT_ROUTE,
      maxlength: 256,
    },
    utm_source: utmFieldSpec,
    utm_medium: utmFieldSpec,
    utm_campaign: utmFieldSpec,
    utm_content: utmFieldSpec,
    utm_term: utmFieldSpec,
    platform: optionalMetadataFieldSpec,
    gclid: optionalMetadataFieldSpec,
    fbclid: optionalMetadataFieldSpec,
    fbp: optionalMetadataFieldSpec,
    fbc: optionalMetadataFieldSpec,
    matchtype: optionalMetadataFieldSpec,
    network: optionalMetadataFieldSpec,
    device: optionalMetadataFieldSpec,
    keyword: optionalMetadataFieldSpec,
    placement: optionalMetadataFieldSpec,
    campaignid: optionalMetadataFieldSpec,
    adgroupid: optionalMetadataFieldSpec,
    clientIp: {
      type: String,
      required: false,
      trim: true,
      maxlength: 64,
    },
    userAgent: {
      type: String,
      required: false,
      trim: true,
      maxlength: 512,
    },
  },
  {
    timestamps: true,
    autoIndex: process.env.NODE_ENV !== 'production',
  },
);

UtmCampaignSchema.index({ createdAt: -1 });
UtmCampaignSchema.index({ userId: 1, utm_source: 1, utm_campaign: 1 });

const UtmCampaign: Model<IUtmCampaign> =
  mongoose.models.UtmCampaign ||
  mongoose.model<IUtmCampaign>('UtmCampaign', UtmCampaignSchema, 'utm_campaigns');

export default UtmCampaign;
