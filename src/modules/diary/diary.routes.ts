import { Router } from 'express';
import * as controller from './diary.controller';
import { validate } from '../../core/middleware/validate';
import { auth } from '../../core/middleware/auth';
import {
  createDiaryEntrySchema,
  updateDiaryEntrySchema,
  getDiaryByIdSchema,
  listDiarySchema,
} from './diary.schemas';

const router = Router();

// Apply auth to all diary routes
router.use(auth);

router.post('/', validate(createDiaryEntrySchema), controller.createEntry);
router.get('/', validate(listDiarySchema), controller.listDiary);
router.get('/stats', controller.getStats);

router.get('/:id', validate(getDiaryByIdSchema), controller.getEntry);
router.patch('/:id', validate(updateDiaryEntrySchema), controller.updateEntry);
router.delete('/:id', validate(getDiaryByIdSchema), controller.deleteEntry);

export default router;
