jest.mock('../src/db', () => ({
  prisma: {
    watchedHistory: {
      upsert: jest.fn(),
      findUnique: jest.fn(),
    },
  },
}));

import { MediaType } from '@prisma/client';
import { prisma } from '../src/db';
import { watchedService } from '../src/modules/watched/watched.service';

describe('WatchedService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('uses idempotent upsert semantics when marking a title as watched', async () => {
    (prisma.watchedHistory.upsert as jest.Mock).mockResolvedValue({
      id: 'record-1',
      userId: 'user-1',
      tmdbId: 550,
      mediaType: MediaType.MOVIE,
      watchCount: 1,
    });

    await watchedService.markWatched('user-1', 550, MediaType.MOVIE, 1);

    expect(prisma.watchedHistory.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: {},
        create: expect.objectContaining({
          watchCount: 1,
        }),
      })
    );
  });

  it('returns the persisted watched record id in status responses', async () => {
    (prisma.watchedHistory.findUnique as jest.Mock).mockResolvedValue({
      id: 'record-42',
      watchCount: 3,
    });

    await expect(watchedService.checkWatched('user-1', 550, MediaType.MOVIE)).resolves.toEqual({
      watched: true,
      watchedId: 'record-42',
      watchCount: 3,
    });
  });
});
