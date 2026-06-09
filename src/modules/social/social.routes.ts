import { Router } from 'express';
import * as controller from './social.controller';
import { validate } from '../../core/middleware/validate';
import { auth } from '../../core/middleware/auth';
import { followUserSchema, getSocialFeedSchema } from './social.schemas';

const router = Router();

// Publicly accessible reads (requester validation optional or auth validated)
router.get('/:userId/followers', controller.getFollowers);
router.get('/:userId/following', controller.getFollowing);

// Requires auth
router.use(auth);

router.get('/feed', validate(getSocialFeedSchema), controller.getFeed);
router.post('/:userId/follow', validate(followUserSchema), controller.followUser);
router.delete('/:userId/follow', validate(followUserSchema), controller.unfollowUser);
router.get('/:userId/follow-status', validate(followUserSchema), controller.checkFollowStatus);

export default router;
