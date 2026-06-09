import { reviewsRepository } from './reviews.repository';
import { notificationsService } from '../notifications/notifications.service';
import { NotFoundError, ForbiddenError } from '../../core/errors/httpErrors';
import { ReportType, NotificationType } from '@prisma/client';

export class ReviewsService {
  public async createReview(userId: string, data: any) {
    return reviewsRepository.create({
      userId,
      ...data,
    });
  }

  public async getReview(id: string) {
    const review = await reviewsRepository.findById(id);
    if (!review) throw new NotFoundError('Review not found');
    return review;
  }

  public async updateReview(id: string, userId: string, data: any) {
    const review = await this.getReview(id);
    if (review.userId !== userId) {
      throw new ForbiddenError('You can only edit your own reviews');
    }
    return reviewsRepository.update(id, data);
  }

  public async deleteReview(id: string, userId: string) {
    const review = await this.getReview(id);
    if (review.userId !== userId) {
      throw new ForbiddenError('You can only delete your own reviews');
    }
    await reviewsRepository.softDelete(id);
  }

  public async listReviews(filters: any) {
    return reviewsRepository.findMany(filters);
  }

  // === Likes ===

  public async likeReview(reviewId: string, userId: string) {
    const review = await this.getReview(reviewId);
    const like = await reviewsRepository.like(review.id, userId);

    // Trigger Notification
    await notificationsService.createNotification(review.userId, userId, NotificationType.LIKE_REVIEW, review.id);

    return like;
  }

  public async unlikeReview(reviewId: string, userId: string) {
    const review = await this.getReview(reviewId);
    await reviewsRepository.unlike(review.id, userId);
  }

  // === Comments ===

  public async addComment(reviewId: string, userId: string, content: string) {
    const review = await this.getReview(reviewId);
    const comment = await reviewsRepository.addComment(review.id, userId, content);

    // Trigger Notification
    await notificationsService.createNotification(review.userId, userId, NotificationType.COMMENT_REVIEW, review.id);

    return comment;
  }

  public async getComments(reviewId: string) {
    const review = await this.getReview(reviewId);
    return reviewsRepository.getComments(review.id);
  }

  public async deleteComment(reviewId: string, commentId: string, userId: string) {
    const comment = await reviewsRepository.findCommentById(commentId);
    if (!comment) throw new NotFoundError('Comment not found');
    if (comment.reviewId !== reviewId) {
      throw new NotFoundError('Comment does not belong to this review');
    }
    if (comment.userId !== userId) {
      throw new ForbiddenError('You can only delete your own comments');
    }
    await reviewsRepository.softDeleteComment(commentId);
  }

  // === Reports ===

  public async reportReview(reviewId: string, reporterId: string, reason: string) {
    const review = await this.getReview(reviewId);
    return reviewsRepository.createReport(reporterId, review.id, ReportType.REVIEW, reason);
  }
}

export const reviewsService = new ReviewsService();
export default reviewsService;
