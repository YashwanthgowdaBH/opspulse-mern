import mongoose from 'mongoose';
import {
  SERVICE_ENVIRONMENTS,
  SERVICE_STATUSES,
} from '../constants/enums.js';

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      minlength: [2, 'Service name must be at least 2 characters'],
      maxlength: [80, 'Service name cannot exceed 80 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [400, 'Description cannot exceed 400 characters'],
      default: '',
    },
    environment: {
      type: String,
      enum: SERVICE_ENVIRONMENTS,
      default: 'production',
    },
    status: {
      type: String,
      enum: SERVICE_STATUSES,
      default: 'operational',
    },
    ownerTeam: {
      type: String,
      required: [true, 'Owner team is required'],
      trim: true,
      maxlength: [60, 'Owner team cannot exceed 60 characters'],
    },
    endpointUrl: {
      type: String,
      trim: true,
      default: '',
    },
    uptimePercent: {
      type: Number,
      min: 0,
      max: 100,
      default: 99.95,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

serviceSchema.index({ environment: 1, status: 1 });

export const Service = mongoose.model('Service', serviceSchema);
