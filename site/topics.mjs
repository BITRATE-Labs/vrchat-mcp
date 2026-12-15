// Each action lists its dedicated MCP tools and API operation IDs.
// The build looks up the matching API tool in docs/tools.md.
export const topics = [
  {
    title: 'Friends & people',
    read: [
      [
        'See who’s online and where friends are, if they share their location.',
        'vrchat_friends_overview vrchat_friends_list',
      ],
      [
        'Look up a friend by name and check their status.',
        'vrchat_friends_search vrchat_friend_details',
      ],
      [
        'Search for people and view the profile details they share with you.',
        'searchUsers checkUserExists vrchat_user_profile getPublicProfile getPrivateProfile',
      ],
      ['See mutual friends and groups.', 'getMutuals getMutualFriends getMutualGroups'],
      ['Check a friendship or pending request.', 'getFriendStatus'],
      ['Read your notes about people.', 'getUserNotes getUserNote'],
    ],
    write: [
      [
        'Send, accept or cancel a friend request.',
        'vrchat_friend_request acceptFriendRequest deleteFriendRequest',
      ],
      ['Send someone a boop.', 'vrchat_boop'],
      ['Remove a friend.', 'unfriend'],
      ['Edit a note about someone.', 'updateUserNote'],
    ],
  },
  {
    title: 'Groups & members',
    read: [
      [
        'Find a group by name or short code and read its profile.',
        'vrchat_groups_search searchGroupsStrict vrchat_group_profile',
      ],
      [
        'See someone’s groups and which one they represent.',
        'vrchat_user_groups getUserRepresentedGroup',
      ],
      [
        'Browse members, look up a specific member and check roles.',
        'vrchat_group_members searchGroupMembers getGroupMember vrchat_group_roles',
      ],
      [
        'Read recent posts and browse the group gallery.',
        'vrchat_group_posts_recent getGroupGalleryImages',
      ],
      [
        'Check your invites, join requests and blocked groups.',
        'getInvitedGroups getUserGroupRequests getBlockedGroups',
      ],
    ],
    write: [
      [
        'Join or leave a group, cancel a request or decline an invite.',
        'joinGroup leaveGroup cancelGroupRequest declineGroupInvite',
      ],
      ['Choose which group you represent.', 'updateGroupRepresentation'],
      ['Invite people to a group.', 'vrchat_group_invite'],
      ['Block a group.', 'blockGroup'],
    ],
  },
  {
    title: 'Worlds',
    read: [
      [
        'Search by name or browse active and recently visited worlds.',
        'vrchat_worlds_search getActiveWorlds getRecentWorlds',
      ],
      [
        'Check a world’s description, tags and publication status.',
        'vrchat_world_profile getWorldMetadata getWorldPublishStatus',
      ],
      [
        'See how many instances are running by region and access type.',
        'vrchat_world_instances_overview getWorldInstance',
      ],
      [
        'Look up your favorite worlds and your rating for a world.',
        'vrchat_worlds_favorites getWorldRating',
      ],
      ['Check whether a world has saved data for you.', 'checkUserPersistenceExists'],
    ],
    write: [
      ['Rate a world or remove your rating.', 'setWorldRating deleteWorldRating'],
      ['Delete your saved data for a world.', 'deleteUserPersistence'],
    ],
  },
  {
    title: 'Instances',
    read: [
      [
        'Find active instances and revisit recent locations.',
        'vrchat_instances_discover getActiveInstances getRecentLocations',
      ],
      [
        'Look up an instance by ID or short name.',
        'getInstance getInstanceByShortName getShortName',
      ],
      [
        'See active instances for a group or across your groups.',
        'vrchat_group_instances_overview getUserGroupInstances getUserGroupInstancesForGroup',
      ],
      [
        'Browse instance categories and vibes.',
        'vrchat_instance_options getInstanceCategories getInstanceVibes',
      ],
      ['Check instance and event counts.', 'getInstanceCount'],
    ],
    write: [
      ['Create or close an instance.', 'vrchat_instance_create closeInstance'],
      ['Link a group instance to an event.', 'vrchat_instance_link_event'],
      ['Preview and send an announcement in your group instance.', 'vrchat_instance_announce'],
    ],
  },
  {
    title: 'Events & calendars',
    read: [
      ['Search events by name, category or tag.', 'vrchat_events_search vrchat_events_discover'],
      [
        'Browse upcoming, featured and followed events.',
        'vrchat_events_upcoming getFeaturedCalendarEvents getFollowedCalendarEvents',
      ],
      [
        'Check a group’s next event or browse its calendar by date.',
        'vrchat_group_event_next vrchat_group_events_list vrchat_group_events_upcoming',
      ],
      [
        'View event details or get an iCalendar entry.',
        'vrchat_group_event_get getGroupCalendarEventICS',
      ],
    ],
    write: [
      ['Follow or unfollow an event.', 'vrchat_event_follow'],
      [
        'Create, edit or cancel a group event.',
        'vrchat_event_create vrchat_event_update vrchat_event_delete',
      ],
    ],
  },
  {
    title: 'Invites & notifications',
    read: [
      [
        'Check friend requests, invites, messages and group or event notices.',
        'vrchat_notifications_recent vrchat_notifications_v2',
      ],
      ['Read a specific notification.', 'getNotification getNotificationV2'],
      ['View your saved invite messages.', 'getInviteMessages getInviteMessage'],
    ],
    write: [
      [
        'Invite someone to join you or another instance.',
        'vrchat_invite_user_to_me vrchat_invite_user',
      ],
      [
        'Send yourself an invite, request one or respond to one.',
        'vrchat_invite vrchat_invite_self requestInvite respondInvite',
      ],
      ['Edit or reset an invite message.', 'updateInviteMessage resetInviteMessage'],
      [
        'Mark notices as read, reply or respond to a request.',
        'markNotificationAsRead acknowledgeNotificationV2 replyNotificationV2 respondNotificationV2',
      ],
      [
        'Dismiss a notification or clear your inbox.',
        'deleteNotification deleteNotificationV2 clearNotifications deleteAllNotificationV2s',
      ],
    ],
  },
  {
    title: 'Avatars & favorites',
    read: [
      [
        'Find avatars, browse styles and look up an avatar’s details.',
        'searchAvatars getAvatarStyles vrchat_avatar_profile',
      ],
      ['See avatars you own or have a license to use.', 'getOwnAvatar getLicensedAvatars'],
      [
        'Browse your favorites and check list limits.',
        'vrchat_favorites getFavoriteGroupsByType getFavoriteGroupContents',
      ],
      ['Check the queue for generating lightweight avatar impostors.', 'getImpostorQueueStats'],
    ],
    write: [
      ['Switch your current or fallback avatar.', 'selectAvatar selectFallbackAvatar'],
      ['Edit the details of an avatar you own.', 'vrchat_avatar_update'],
      ['Generate or remove an avatar impostor.', 'enqueueImpostor deleteImpostor'],
      [
        'Add or remove favorites, edit a list or clear it.',
        'vrchat_favorite_add vrchat_favorite_remove updateFavoriteGroup clearFavoriteGroup',
      ],
    ],
  },
  {
    title: 'VRCX history',
    read: [
      ['Check which local VRCX database and account are available.', 'vrcx_db_status'],
      [
        'Look back at recent world visits and instances.',
        'vrcx_gamelog_world_visits_recent vrcx_instances_recent',
      ],
      [
        'Check when you last met someone and how much time you’ve spent together.',
        'vrcx_user_relationship_summary vrcx_user_relationship_sessions',
      ],
      [
        'Read your VRCX memos about people, worlds and avatars.',
        'vrcx_memos_user_get vrcx_memos_world_get vrcx_memos_avatar_get',
      ],
    ],
  },
  {
    title: 'Profile & settings',
    read: [
      ['See your profile, current status and status message.', 'vrchat_me vrchat_status_get'],
      [
        'Check your account standing, age verification and permissions.',
        'getAccountStanding getAgeVerificationStatus getAssignedPermissions getPermission',
      ],
      [
        'Review interests, client preferences and tutorial progress.',
        'getInterestsAndPreferences getUserClientConfig getUserTutorialStatus',
      ],
    ],
    write: [
      ['Set your status and message.', 'vrchat_status_set'],
      ['Edit your bio, links, icon, pronouns and content filters.', 'vrchat_profile_update'],
      [
        'Edit interests, tags and badges.',
        'updateInterestsAndPreferences addTags removeTags updateBadge',
      ],
      [
        'Create, edit or delete a profile theme.',
        'createProfileTheme updateProfileTheme deleteProfileTheme',
      ],
      [
        'Change client preferences, complete tutorials or reset progress.',
        'updateUserClientConfig completeUserTutorial clearUserTutorials',
      ],
    ],
  },
  {
    title: 'Group management',
    read: [
      [
        'Review permissions, outstanding invites and join requests.',
        'getGroupPermissions getUserAllGroupPermissions getGroupInvites getGroupRequests',
      ],
      [
        'Look through the audit log by action type.',
        'getGroupAuditLogs getGroupAuditLogEntryTypes',
      ],
      ['View the group’s nameplate image.', 'getGroupNameplateImage'],
      ['Check whether you can transfer ownership.', 'getGroupTransferability'],
    ],
    write: [
      ['Create, edit or delete a group.', 'createGroup updateGroup deleteGroup'],
      [
        'Accept or decline join requests, revoke invites and update memberships.',
        'respondGroupJoinRequest deleteGroupInvite updateGroupMember',
      ],
      ['Create, edit or delete roles and assign or remove them.', 'vrchat_group_roles_manage'],
      [
        'Write, edit or delete group posts and notify members about a new post.',
        'vrchat_group_post_create vrchat_group_post_update vrchat_group_post_delete',
      ],
      [
        'Create, edit or delete galleries.',
        'createGroupGallery updateGroupGallery deleteGroupGallery',
      ],
      [
        'Add, reorder or remove images in a gallery.',
        'addGroupGalleryImage setGroupGalleryFileOrder deleteGroupGalleryImage',
      ],
      ['Remove a nameplate image.', 'deleteGroupNameplateImage'],
      [
        'Start, accept or cancel a group ownership transfer.',
        'initiateOrAcceptGroupTransfer cancelGroupTransfer',
      ],
    ],
  },
  {
    title: 'Moderation & reports',
    read: [
      [
        'See your player and avatar moderation settings.',
        'getPlayerModerations getGlobalAvatarModerations',
      ],
      ['Review your reports and past feedback.', 'getModerationReports getUserFeedback'],
      ['List people banned from a group.', 'getGroupBans'],
    ],
    write: [
      [
        'Block or mute a player, undo a decision or clear your list.',
        'moderateUser unmoderateUser clearAllPlayerModerations',
      ],
      [
        'Set or remove an avatar moderation rule.',
        'createGlobalAvatarModeration deleteGlobalAvatarModeration',
      ],
      ['Submit or remove a moderation report.', 'submitModerationReport deleteModerationReport'],
      ['Kick, ban or unban a group member.', 'kickGroupMember banGroupMember unbanGroupMember'],
    ],
  },
  {
    title: 'Gallery, prints & files',
    read: [
      ['Browse your gallery and find image IDs for posts and events.', 'vrchat_gallery_images'],
      ['List prints or look up one print.', 'getUserPrints getPrint'],
      [
        'Browse files, check upload progress and request a file version.',
        'getFiles getFile getFileDataUploadStatus downloadFileVersion',
      ],
      [
        'Review file analysis and content agreement status.',
        'getFileAnalysis getFileAnalysisStandard getFileAnalysisSecurity getContentAgreementStatus',
      ],
    ],
    write: [
      [
        'Upload a static PNG from an allowed folder to your gallery.',
        'vrchat_gallery_image_upload',
      ],
      ['Delete a gallery image or print.', 'vrchat_gallery_image_delete deletePrint'],
      [
        'Create file records and versions or start and finish upload requests.',
        'createFile createFileVersion startFileDataUpload finishFileDataUpload',
      ],
      ['Delete files or individual versions.', 'deleteFile deleteFileVersion'],
    ],
  },
  {
    title: 'Inventory & props',
    read: [
      [
        'Browse inventory, cosmetics, collections and drops.',
        'getInventory getGlobalInventory getCosmetics getUserCosmetics getInventoryCollections getInventoryDrops',
      ],
      [
        'Inspect an item or its template.',
        'getOwnInventoryItem getUserInventoryItem getInventoryTemplate',
      ],
      [
        'Get spawn or sharing details for an item pedestal.',
        'spawnInventoryItem shareInventoryItemPedestal',
      ],
      ['Browse props and look up their details.', 'listProps getProp'],
    ],
    write: [
      [
        'Equip or unequip an item, edit it or delete it.',
        'equipOwnInventoryItem unequipOwnInventorySlot updateOwnInventoryItem deleteOwnInventoryItem',
      ],
      [
        'Share or consume an item, or redeem a reward.',
        'shareInventoryItemDirect consumeOwnInventoryItem redeemReward',
      ],
      ['Create, edit or delete a prop.', 'createProp updateProp deleteProp'],
    ],
  },
  {
    title: 'Stores & purchases',
    read: [
      [
        'Browse stores, shelves and product listings.',
        'listStores getStore getStoreShelves getProductListings getProductListing getProductListingAlternate getProductListingProducts',
      ],
      ['See available credit bundles.', 'getTokenBundles'],
      [
        'Check subscriptions, eligibility and active licenses.',
        'getSubscriptions getCurrentSubscriptions getEconomySubscriptions getRecentSubscription getUserSubscriptionEligible getActiveLicenses getLicenseGroup',
      ],
      [
        'Review purchase history, gift purchases and Steam transactions.',
        'getProductPurchases getProductPurchase getProductPurchaseHistory getProductPurchaseStacks getBulkGiftPurchases getSteamTransactions getSteamTransaction',
      ],
      [
        'Check account details, balances and service availability.',
        'getBalance getEconomyBalance getEconomyBalances getEconomyAccount getEconomyStatus',
      ],
      [
        'Review creator earnings, payouts and verification status.',
        'getEarningsMetrics getEconomyPayouts getEconomyPayoutStatus getUserTiliaKyc',
      ],
      ['List your products.', 'listUserProducts'],
    ],
    write: [
      [
        'Create, edit or delete products and store listings.',
        'createProduct updateProduct deleteProduct createProductListingDirect updateProductListingDirect deleteProductListingDirect',
      ],
    ],
  },
  {
    title: 'Creator jams & betas',
    read: [
      [
        'Find creator jams, read the details and browse submissions.',
        'getJams getJam getJamSubmissions',
      ],
      ['Look up beta programs and check your registration.', 'getBeta getBetaRegistration'],
      ['View asset bundles if you have administrator access.', 'getAdminAssetBundle'],
    ],
    write: [
      ['Submit an entry to a jam or withdraw it.', 'submitJamContent deleteJamSubmission'],
      ['Update asset review notes if you have review permissions.', 'updateAssetReviewNotes'],
    ],
  },
  {
    title: 'Connection & status',
    read: [
      [
        'Check service health, scheduled maintenance and recent incidents.',
        'vrchat_status_page_overview getHealth',
      ],
      [
        'Check the server time and how many people are online.',
        'vrchat_system_time getCurrentOnlineUsers',
      ],
      [
        'Start local sign-in, check your connection or sign out.',
        'vrchat_auth_begin vrchat_auth_status vrchat_auth_logout',
      ],
      ['Clear the server’s local cache.', 'vrchat_cache_invalidate'],
      [
        'Inspect VRChat’s API settings, news banners and featured content.',
        'vrchat_config_get getInfoPush getInfoPushContent',
      ],
      [
        'Look up website versions, scripts and stylesheets.',
        'getFrontendBranches getJavaScript getCSS',
      ],
    ],
  },
];
