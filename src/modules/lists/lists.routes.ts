import { Router } from 'express';
import * as controller from './lists.controller';
import { validate } from '../../core/middleware/validate';
import { auth } from '../../core/middleware/auth';
import {
  createListSchema,
  updateListSchema,
  getListByIdSchema,
  addListItemSchema,
  removeListItemSchema,
  reorderListSchema,
} from './lists.schemas';

const router = Router();

// Public Read endpoint
router.get('/:id', validate(getListByIdSchema), controller.getList);

// Mutating endpoints require auth
router.post('/', auth, validate(createListSchema), controller.createList);
router.get('/', auth, controller.listUserLists);
router.patch('/:id', auth, validate(updateListSchema), controller.updateList);
router.delete('/:id', auth, validate(getListByIdSchema), controller.deleteList);

router.post('/:id/items', auth, validate(addListItemSchema), controller.addListItem);
router.delete('/:id/items/:itemId', auth, validate(removeListItemSchema), controller.removeListItem);
router.patch('/:id/items/reorder', auth, validate(reorderListSchema), controller.reorderList);

export default router;
