import { Router } from 'express';
import {
  addTimelineNote,
  createIncident,
  deleteIncident,
  getIncidentById,
  getIncidentStats,
  listIncidents,
  updateIncident,
} from '../controllers/incidentController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createIncidentSchema,
  objectIdParamSchema,
  timelineNoteSchema,
  updateIncidentSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(protect);

router.get('/stats', getIncidentStats);
router.get('/', listIncidents);
router.post('/', validate(createIncidentSchema), createIncident);
router.get('/:id', validate(objectIdParamSchema, 'params'), getIncidentById);
router.patch(
  '/:id',
  validate(objectIdParamSchema, 'params'),
  validate(updateIncidentSchema),
  updateIncident
);
router.post(
  '/:id/timeline',
  validate(objectIdParamSchema, 'params'),
  validate(timelineNoteSchema),
  addTimelineNote
);
router.delete('/:id', validate(objectIdParamSchema, 'params'), deleteIncident);

export default router;
