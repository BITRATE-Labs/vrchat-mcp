import { z } from 'zod';
import { schemas } from '../generated/vrchat-schemas.js';

const categoryId = schemas.InstanceCategoryID.trim()
  .min(1)
  .describe('ID from vrchat_instance_options.');
const vibeId = schemas.InstanceVibeID.trim().min(1);
const instanceTarget = {
  groupId: schemas.GroupID.trim().min(1).describe('Owning group.'),
  worldId: schemas.WorldID.trim().min(1).describe('Instance world.'),
  instanceId: schemas.InstanceID.trim()
    .min(1)
    .refine((value) => !value.includes(':'), {
      message: 'instanceId must be the instance portion only, without the worldId prefix.',
    })
    .describe('ID without the world prefix.'),
};

export const InstanceOptionsSchema = z.strictObject({});
export const InstanceOptionsOutputSchema = z.object({
  categories: z.array(z.object({ id: schemas.InstanceCategoryID, name: z.string() })),
  vibes: z.array(z.object({ id: schemas.InstanceVibeID, title: z.string() })),
});

export const InstanceDiscoverySchema = z.strictObject({
  limit: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .describe('Max results for this request.'),
  region: schemas.CreateInstanceRequest.shape.region.optional(),
  platform: schemas.InstanceDiscoveryPlatform.optional(),
  mode: schemas.InstanceDiscoveryMode.optional().describe('How VRChat ranks instances.'),
  worldIds: z
    .array(schemas.WorldID.trim().min(1))
    .min(1)
    .optional()
    .describe('Match any listed world.'),
  groupIds: z
    .array(schemas.GroupID.trim().min(1))
    .min(1)
    .optional()
    .describe('Match any listed group.'),
  groupHosted: z.boolean().optional().describe('Only group hosts if true.'),
  categoryId: categoryId.optional(),
  vibeIds: z.array(vibeId).min(1).optional().describe('Vibe IDs from vrchat_instance_options.'),
  minOccupants: z.number().int().nonnegative().optional(),
  maxOccupants: z.number().int().nonnegative().optional(),
  minSpotsLeft: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .describe('Open spots (access may vary).'),
  capacityLimit: schemas.InstanceDiscoveryCapacityLimit.optional().describe(
    'Capacity used for open spots.'
  ),
  anyWorldTag: z
    .array(z.string().trim().min(1))
    .min(1)
    .optional()
    .describe('Match any tag (restricted).'),
  notWorldTag: z
    .array(z.string().trim().min(1))
    .min(1)
    .optional()
    .describe('Exclude tags (restricted).'),
  worldPool: schemas.InstanceDiscoveryWorldPool.optional().describe('Restrict to trending worlds.'),
});

export const DiscoveredInstanceSchema = z.object({
  worldId: schemas.WorldID,
  worldName: z.string().optional(),
  instanceId: schemas.InstanceID,
  launchUrl: z.string().optional(),
  location: z.string().optional(),
  displayName: z.string().nullish(),
  type: schemas.InstanceType.optional(),
  groupAccessType: z.string().optional(),
  ownerId: z.string().nullish(),
  ownerName: z.string().nullish(),
  region: schemas.Region.optional(),
  userCount: z.number().int().nonnegative().optional(),
  capacity: z.number().int().nonnegative().optional(),
  full: z.boolean().optional(),
  hasCapacityForYou: z.boolean().optional(),
  queueSize: z.number().int().nonnegative().optional(),
  categoryId: schemas.InstanceCategoryID.nullish(),
  vibeIds: z.array(schemas.InstanceVibeID).optional(),
  dominantLanguage: z.string().nullish(),
  minimumAvatarPerformance: z.string().nullish(),
  calendarEntryId: schemas.CalendarID.nullish(),
});

export const InstanceDiscoveryOutputSchema = z.object({
  instances: z.array(DiscoveredInstanceSchema),
});

export const InstanceCreateSchema = z.strictObject({
  worldId: schemas.WorldID,
  type: schemas.InstanceType,
  region: schemas.CreateInstanceRequest.shape.region,
  groupId: schemas.GroupID.optional(),
  ownerId: schemas.CreateInstanceRequest.shape.ownerId,
  groupAccessType: schemas.GroupAccessType.optional(),
  roleIds: z.array(schemas.GroupRoleID).optional(),
  displayName: schemas.CreateInstanceRequest.shape.displayName,
  description: schemas.CreateInstanceRequest.shape.description,
  categoryId: categoryId.optional(),
  vibeIds: z
    .array(vibeId)
    .max(3)
    .optional()
    .describe('Up to three IDs from vrchat_instance_options.'),
  languages: z
    .array(schemas.LanguageTag.trim().min(1))
    .optional()
    .describe('BCP-47 tags such as pt-BR.'),
  minimumAvatarPerformance: schemas.CreateInstanceRequest.shape.minimumAvatarPerformance,
  inviteOnly: z.boolean().optional(),
  canRequestInvite: z.boolean().optional(),
  queueEnabled: z.boolean().optional(),
  ageGate: z.boolean().optional(),
  calendarEntryId: schemas.CreateInstanceRequest.shape.calendarEntryId,
  instancePersistenceEnabled: schemas.CreateInstanceRequest.shape.instancePersistenceEnabled,
  playerPersistenceEnabled: schemas.CreateInstanceRequest.shape.playerPersistenceEnabled,
  closedAt: schemas.CreateInstanceRequest.shape.closedAt,
  hardClose: z.boolean().optional(),
  contentSettings: schemas.InstanceContentSettings.optional(),
});

export const InstanceSummarySchema = schemas.Instance.pick({
  id: true,
  instanceId: true,
  location: true,
  worldId: true,
  userCount: true,
  n_users: true,
  capacity: true,
  recommendedCapacity: true,
  full: true,
  hasCapacityForYou: true,
  queueEnabled: true,
  queueSize: true,
  calendarEntryId: true,
  type: true,
  groupAccessType: true,
  region: true,
  photonRegion: true,
  canRequestInvite: true,
  tags: true,
  displayName: true,
  shortName: true,
  name: true,
})
  .partial()
  .extend({
    region: schemas.Region.optional(),
    photonRegion: schemas.Region.optional(),
  });

// A create response can also contain a world, users, and private connection data.
// Return only the summary and avoid filling in absent fields from OpenAPI defaults.
export const CreatedInstanceSchema = InstanceSummarySchema.strip().extend({
  full: z.boolean().optional(),
  canRequestInvite: z.boolean().optional(),
  groupAccessType: z.string().optional(),
  description: z.string().nullish(),
  categoryId: schemas.InstanceCategoryID.nullish(),
  vibeIds: z.array(schemas.InstanceVibeID).optional(),
  creationLanguages: z.array(z.string()).optional(),
  minimumAvatarPerformance: z.string().nullish(),
});

export const InstanceCreateOutputSchema = z.object({
  status: z.enum(['created', 'accepted']),
  instance: CreatedInstanceSchema.nullable(),
  warning: z.string().optional(),
});

export const InstanceLinkEventSchema = z.strictObject({
  ...instanceTarget,
  calendarId: schemas.CalendarID.describe('Group event.'),
});

export const InstanceLinkEventOutputSchema = z.object({
  status: z.enum(['linked', 'already_linked', 'accepted']),
  groupId: schemas.GroupID,
  calendarId: schemas.CalendarID,
  eventTitle: z.string(),
  location: z.string(),
  instanceName: z.string(),
  warning: z.string().optional(),
});

const announcementBody = {
  title: z.string().trim().min(1),
  message: z.string().trim().min(1),
  imageId: schemas.FileID.trim().min(1).optional(),
  imageVersion: z.number().int().nonnegative().optional(),
};

export const InstanceAnnouncementSchema = z.strictObject({
  ...instanceTarget,
  ...announcementBody,
  send: z
    .boolean()
    .optional()
    .describe('True sends to everyone here.'),
});

export const InstanceAnnouncementOutputSchema = z.object({
  status: z.enum(['preview', 'sent']),
  groupId: schemas.GroupID,
  location: z.string(),
  instanceName: z.string(),
  ...announcementBody,
});

export type InstanceDiscoveryInput = z.infer<typeof InstanceDiscoverySchema>;
export type InstanceAnnouncementInput = z.infer<typeof InstanceAnnouncementSchema>;
export type InstanceCreateInput = z.infer<typeof InstanceCreateSchema>;
export type InstanceLinkEventInput = z.infer<typeof InstanceLinkEventSchema>;
export type InstanceSummary = z.infer<typeof InstanceSummarySchema>;
export type InstanceCreateRequest = z.input<typeof schemas.CreateInstanceRequest>;
