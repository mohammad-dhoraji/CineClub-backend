import { MediaType } from '@prisma/client';
import { replaceTopPicksSchema, removeFavoriteSchema } from '../src/modules/users/users.schemas';

describe('users.schemas', () => {
  it('accepts favorite delete params without a phantom id field', () => {
    expect(() =>
      removeFavoriteSchema.parse({
        params: { tmdbId: '550' },
        query: { mediaType: MediaType.MOVIE },
      })
    ).not.toThrow();
  });

  it('rejects duplicate titles in top picks payloads', () => {
    expect(() =>
      replaceTopPicksSchema.parse({
        body: {
          picks: [
            { tmdbId: 550, mediaType: MediaType.MOVIE },
            { tmdbId: 550, mediaType: MediaType.MOVIE },
          ],
        },
      })
    ).toThrow('Top picks cannot contain duplicate titles');
  });
});
