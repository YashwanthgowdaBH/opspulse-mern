import mongoose from 'mongoose';
import {
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
} from '../constants/enums.js';

const timelineEntrySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [4, 'Title must be at least 4 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Incident description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    severity: {
      type: String,
      enum: INCIDENT_SEVERITIES,
      default: 'SEV3',
    },
    status: {
      type: String,
      enum: INCIDENT_STATUSES,
      default: 'open',
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Affected service is required'],
    },
    assigneeName: {
      type: String,
      trim: true,
      maxlength: [80, 'Assignee name cannot exceed 80 characters'],
      default: 'Unassigned',
    },
    rootCause: {
      type: String,
      trim: true,
      maxlength: [1000, 'Root cause cannot exceed 1000 characters'],
      default: '',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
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

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ service: 1 });

export const Incident = mongoose.model('Incident', incidentSchema);
