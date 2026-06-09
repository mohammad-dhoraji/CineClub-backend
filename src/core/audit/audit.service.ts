import { prisma } from '../../db';

export class AuditService {
  public async log(params: {
    userId?: string;
    action: string;
    entity: string;
    entityId?: string | null;
    metadata?: any;
    ipAddress?: string | null;
    userAgent?: string | null;
  }) {
    try {
      // Package extra properties into the details JSON field as defined by the Prisma schema
      const detailsJson = {
        entity: params.entity,
        entityId: params.entityId,
        userAgent: params.userAgent,
        metadata: params.metadata,
      };

      return await prisma.auditLog.create({
        data: {
          userId: params.userId,
          action: params.action,
          details: detailsJson,
          ipAddress: params.ipAddress,
        },
      });
    } catch (error) {
      // Don't crash request if audit logging fails, just log warning
      console.error('Audit log failed:', error);
    }
  }
}

export const auditService = new AuditService();
export default auditService;
