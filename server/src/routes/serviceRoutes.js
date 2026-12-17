import { Router } from 'express';
import {
  createService,
  deleteService,
  listServices,
  updateService,
} from '../controllers/serviceController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createServiceSchema,
  objectIdParamSchema,
  updateServiceSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(protect);

router.get('/', listServices);
router.post('/', validate(createServiceSchema), createService);
router.patch(
  '/:id',
  validate(objectIdParamSchema, 'params'),
  validate(updateServiceSchema),
  updateService
);
router.delete('/:id', validate(objectIdParamSchema, 'params'), deleteService);

export default router;
