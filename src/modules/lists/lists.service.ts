import { listsRepository } from './lists.repository';
import { NotFoundError, ForbiddenError } from '../../core/errors/httpErrors';
import { MediaType } from '@prisma/client';

export class ListsService {
  public async createList(userId: string, data: any) {
    return listsRepository.create({
      userId,
      ...data,
    });
  }

  public async getList(id: string, userId?: string) {
    const list = await listsRepository.findById(id);
    if (!list) throw new NotFoundError('List not found');
    
    // Privacy check
    if (list.isPrivate && list.userId !== userId) {
      throw new ForbiddenError('This list is private');
    }
    
    return list;
  }

  public async updateList(id: string, userId: string, data: any) {
    const list = await this.getList(id, userId);
    if (list.userId !== userId) {
      throw new ForbiddenError('You do not have permission to edit this list');
    }
    return listsRepository.update(list.id, data);
  }

  public async deleteList(id: string, userId: string) {
    const list = await this.getList(id, userId);
    if (list.userId !== userId) {
      throw new ForbiddenError('You do not have permission to delete this list');
    }
    await listsRepository.softDelete(list.id);
  }

  public async listUserLists(userId: string) {
    return listsRepository.findUserLists(userId);
  }

  // === Items ===

  public async addItem(listId: string, userId: string, tmdbId: number, mediaType: MediaType, sortOrder = 0, notes?: string | null) {
    const list = await this.getList(listId, userId);
    if (list.userId !== userId) {
      throw new ForbiddenError('You do not have permission to modify this list');
    }
    return listsRepository.addItem(list.id, tmdbId, mediaType, sortOrder, notes);
  }

  public async removeItem(listId: string, userId: string, itemId: string) {
    const list = await this.getList(listId, userId);
    if (list.userId !== userId) {
      throw new ForbiddenError('You do not have permission to modify this list');
    }
    await listsRepository.removeItem(list.id, itemId);
  }

  public async reorderItems(listId: string, userId: string, items: Array<{ id: string; sortOrder: number }>) {
    const list = await this.getList(listId, userId);
    if (list.userId !== userId) {
      throw new ForbiddenError('You do not have permission to modify this list');
    }
    await listsRepository.reorderItems(list.id, items);
  }
}

export const listsService = new ListsService();
export default listsService;
