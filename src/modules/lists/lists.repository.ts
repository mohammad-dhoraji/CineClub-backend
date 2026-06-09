import { prisma } from '../../db';
import { CustomList, ListItem, MediaType } from '@prisma/client';

export class ListsRepository {
  public async create(data: {
    userId: string;
    name: string;
    description?: string | null;
    isRanked?: boolean;
    isPrivate?: boolean;
  }): Promise<CustomList> {
    return prisma.customList.create({
      data,
    });
  }

  public async update(id: string, data: Partial<Omit<CustomList, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<CustomList> {
    return prisma.customList.update({
      where: { id },
      data,
    });
  }

  public async softDelete(id: string): Promise<void> {
    await prisma.customList.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  public async findById(id: string) {
    return prisma.customList.findFirst({
      where: { id, deletedAt: null },
      include: {
        items: {
          orderBy: { sortOrder: 'asc' },
        },
        user: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  public async findUserLists(userId: string): Promise<CustomList[]> {
    return prisma.customList.findMany({
      where: { userId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { items: true },
        },
      },
    });
  }

  // === List Items ===

  public async addItem(listId: string, tmdbId: number, mediaType: MediaType, sortOrder = 0, notes?: string | null): Promise<ListItem> {
    return prisma.listItem.upsert({
      where: {
        listId_tmdbId_mediaType: {
          listId,
          tmdbId,
          mediaType,
        },
      },
      update: {
        sortOrder,
        notes,
      },
      create: {
        listId,
        tmdbId,
        mediaType,
        sortOrder,
        notes,
      },
    });
  }

  public async removeItem(listId: string, itemId: string): Promise<void> {
    await prisma.listItem.deleteMany({
      where: {
        id: itemId,
        listId,
      },
    });
  }

  public async reorderItems(listId: string, items: Array<{ id: string; sortOrder: number }>): Promise<void> {
    const transactions = items.map((item) =>
      prisma.listItem.updateMany({
        where: { id: item.id, listId },
        data: { sortOrder: item.sortOrder },
      })
    );
    await prisma.$transaction(transactions);
  }
}

export const listsRepository = new ListsRepository();
export default listsRepository;
