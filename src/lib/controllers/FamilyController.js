import FamilyDao, { FamilyContentDao } from '../dao/FamilyDao.js';

class FamilyController {
    constructor(familyDao = new FamilyDao(), familyContentDao = new FamilyContentDao()) {
        this.familyDao = familyDao;
        this.familyContentDao = familyContentDao;
        console.log('[FamilyController] FamilyController initialized');
    }

    // Family Member Management
    async getFamilyMembersByBabyId(babyId) {
        try {
            console.log(`[FamilyController] getFamilyMembersByBabyId: Fetching family members for baby: ${babyId}`);
            const members = await this.familyDao.getFamilyMembersByBabyId(parseInt(babyId));
            console.log(`[FamilyController] getFamilyMembersByBabyId: Found ${members.length} family members`);
            return members;
        } catch (error) {
            console.error(`[FamilyController] getFamilyMembersByBabyId: Error occurred for baby: ${babyId}`, error);
            throw new Error(`Failed to get family members: ${error.message}`);
        }
    }

    async inviteFamilyMember(memberData) {
        try {
            console.log(`[FamilyController] inviteFamilyMember: Inviting family member for baby: ${memberData.babyId}`);
            
            // Validation
            if (!memberData.babyId || !memberData.name || !memberData.email || !memberData.relationship) {
                throw new Error('Missing required fields: babyId, name, email, relationship');
            }

            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(memberData.email)) {
                throw new Error('Invalid email format');
            }

            // Check if member already exists
            const existingMembers = await this.familyDao.getFamilyMembersByBabyId(parseInt(memberData.babyId));
            const existingMember = existingMembers.find(member => member.email === memberData.email);
            if (existingMember) {
                throw new Error('Family member with this email already exists');
            }

            const newMember = await this.familyDao.createFamilyMember({
                ...memberData,
                babyId: parseInt(memberData.babyId),
                invitedBy: parseInt(memberData.invitedBy),
                status: 'active',
                inviteStatus: 'pending'
            });
            
            console.log(`[FamilyController] inviteFamilyMember: Family member invited with ID: ${newMember.id}`);
            
            // TODO: Send invitation email
            // await this.sendInvitationEmail(newMember);
            
            return newMember;
        } catch (error) {
            console.error('[FamilyController] inviteFamilyMember: Error occurred', error);
            throw new Error(`Failed to invite family member: ${error.message}`);
        }
    }

    async updateFamilyMember(id, updatedData) {
        try {
            console.log(`[FamilyController] updateFamilyMember: Updating family member with ID: ${id}`);
            
            // Remove sensitive fields
            const { id: _, babyId, userId, dateCreated, invitedBy, ...safeData } = updatedData;

            const updatedMember = await this.familyDao.updateFamilyMember(parseInt(id), safeData);
            if (!updatedMember) {
                console.log(`[FamilyController] updateFamilyMember: Family member not found with ID: ${id}`);
                return null;
            }
            
            console.log(`[FamilyController] updateFamilyMember: Family member updated with ID: ${id}`);
            return updatedMember;
        } catch (error) {
            console.error(`[FamilyController] updateFamilyMember: Error occurred for ID: ${id}`, error);
            throw new Error(`Failed to update family member: ${error.message}`);
        }
    }

    async removeFamilyMember(id) {
        try {
            console.log(`[FamilyController] removeFamilyMember: Removing family member with ID: ${id}`);
            const deletedMember = await this.familyDao.deleteFamilyMember(parseInt(id));
            if (!deletedMember) {
                console.log(`[FamilyController] removeFamilyMember: Family member not found with ID: ${id}`);
                return null;
            }
            
            console.log(`[FamilyController] removeFamilyMember: Family member removed with ID: ${id}`);
            return deletedMember;
        } catch (error) {
            console.error(`[FamilyController] removeFamilyMember: Error occurred for ID: ${id}`, error);
            throw new Error(`Failed to remove family member: ${error.message}`);
        }
    }

    async updateMemberPermissions(id, permissions) {
        try {
            console.log(`[FamilyController] updateMemberPermissions: Updating permissions for member: ${id}`);
            
            const validPermissions = ['view', 'edit', 'delete', 'invite', 'share'];
            const providedPermissions = Object.keys(permissions);
            
            for (const permission of providedPermissions) {
                if (!validPermissions.includes(permission)) {
                    throw new Error(`Invalid permission: ${permission}`);
                }
            }

            const updatedMember = await this.familyDao.updateFamilyMember(parseInt(id), { permissions });
            if (!updatedMember) {
                console.log(`[FamilyController] updateMemberPermissions: Family member not found with ID: ${id}`);
                return null;
            }
            
            console.log(`[FamilyController] updateMemberPermissions: Permissions updated for member: ${id}`);
            return updatedMember;
        } catch (error) {
            console.error(`[FamilyController] updateMemberPermissions: Error occurred`, error);
            throw new Error(`Failed to update member permissions: ${error.message}`);
        }
    }

    async getFamilyStats(babyId) {
        try {
            console.log(`[FamilyController] getFamilyStats: Getting family stats for baby: ${babyId}`);
            const stats = await this.familyDao.getFamilyStats(parseInt(babyId));
            console.log(`[FamilyController] getFamilyStats: Stats calculated for baby: ${babyId}`);
            return stats;
        } catch (error) {
            console.error(`[FamilyController] getFamilyStats: Error occurred`, error);
            throw new Error(`Failed to get family stats: ${error.message}`);
        }
    }

    // Family Content Management
    async getSharedContent(babyId) {
        try {
            console.log(`[FamilyController] getSharedContent: Fetching shared content for baby: ${babyId}`);
            const content = await this.familyContentDao.getContentByBabyId(parseInt(babyId));
            console.log(`[FamilyController] getSharedContent: Found ${content.length} shared items`);
            return content;
        } catch (error) {
            console.error(`[FamilyController] getSharedContent: Error occurred for baby: ${babyId}`, error);
            throw new Error(`Failed to get shared content: ${error.message}`);
        }
    }

    async shareContent(contentData) {
        try {
            console.log(`[FamilyController] shareContent: Sharing ${contentData.contentType} for baby: ${contentData.babyId}`);
            
            // Validation
            if (!contentData.babyId || !contentData.sharedBy || !contentData.contentType) {
                throw new Error('Missing required fields: babyId, sharedBy, contentType');
            }

            const validTypes = ['milestone', 'photo', 'video', 'note', 'activity'];
            if (!validTypes.includes(contentData.contentType)) {
                throw new Error(`Invalid content type. Must be one of: ${validTypes.join(', ')}`);
            }

            if (!contentData.title || !contentData.description) {
                throw new Error('Title and description are required');
            }

            const newContent = await this.familyContentDao.createContent({
                ...contentData,
                babyId: parseInt(contentData.babyId),
                sharedBy: parseInt(contentData.sharedBy)
            });
            
            console.log(`[FamilyController] shareContent: Content shared with ID: ${newContent.id}`);
            return newContent;
        } catch (error) {
            console.error('[FamilyController] shareContent: Error occurred', error);
            throw new Error(`Failed to share content: ${error.message}`);
        }
    }

    async addReaction(contentId, userId, reactionType) {
        try {
            console.log(`[FamilyController] addReaction: Adding reaction to content: ${contentId}`);
            
            const validReactions = ['heart', 'laugh', 'surprise', 'celebrate', 'love'];
            if (!validReactions.includes(reactionType)) {
                throw new Error(`Invalid reaction type. Must be one of: ${validReactions.join(', ')}`);
            }

            const updatedContent = await this.familyContentDao.addReaction(
                parseInt(contentId), 
                parseInt(userId), 
                reactionType
            );
            
            if (!updatedContent) {
                console.log(`[FamilyController] addReaction: Content not found with ID: ${contentId}`);
                return null;
            }
            
            console.log(`[FamilyController] addReaction: Reaction added to content: ${contentId}`);
            return updatedContent;
        } catch (error) {
            console.error(`[FamilyController] addReaction: Error occurred`, error);
            throw new Error(`Failed to add reaction: ${error.message}`);
        }
    }

    async addComment(contentId, userId, comment) {
        try {
            console.log(`[FamilyController] addComment: Adding comment to content: ${contentId}`);
            
            if (!comment || comment.trim().length === 0) {
                throw new Error('Comment cannot be empty');
            }

            if (comment.length > 500) {
                throw new Error('Comment cannot exceed 500 characters');
            }

            const updatedContent = await this.familyContentDao.addComment(
                parseInt(contentId), 
                parseInt(userId), 
                comment.trim()
            );
            
            if (!updatedContent) {
                console.log(`[FamilyController] addComment: Content not found with ID: ${contentId}`);
                return null;
            }
            
            console.log(`[FamilyController] addComment: Comment added to content: ${contentId}`);
            return updatedContent;
        } catch (error) {
            console.error(`[FamilyController] addComment: Error occurred`, error);
            throw new Error(`Failed to add comment: ${error.message}`);
        }
    }

    // Family Dashboard
    async getFamilyDashboard(babyId) {
        try {
            console.log(`[FamilyController] getFamilyDashboard: Getting family dashboard for baby: ${babyId}`);
            
            const [members, stats, recentContent] = await Promise.all([
                this.getFamilyMembersByBabyId(babyId),
                this.getFamilyStats(babyId),
                this.getSharedContent(babyId)
            ]);

            const recentActivity = this.generateRecentActivity(members, recentContent);

            return {
                members,
                stats,
                recentContent: recentContent.slice(0, 10), // Latest 10 items
                recentActivity: recentActivity.slice(0, 5) // Latest 5 activities
            };
        } catch (error) {
            console.error(`[FamilyController] getFamilyDashboard: Error occurred`, error);
            throw new Error(`Failed to get family dashboard: ${error.message}`);
        }
    }

    // Helper method to generate recent activity timeline
    generateRecentActivity(members, content) {
        try {
            const activities = [];
            
            // Add member activities
            members.forEach(member => {
                if (member.lastActive) {
                    activities.push({
                        type: 'member_active',
                        user: member.name,
                        action: 'was active',
                        time: member.lastActive,
                        icon: '👤'
                    });
                }
                
                if (member.dateJoined && member.inviteStatus === 'accepted') {
                    activities.push({
                        type: 'member_joined',
                        user: member.name,
                        action: 'joined the family',
                        time: member.dateJoined,
                        icon: '🎉'
                    });
                }
            });

            // Add content activities
            content.forEach(item => {
                const user = members.find(m => m.userId === item.sharedBy)?.name || 'Someone';
                
                activities.push({
                    type: 'content_shared',
                    user: user,
                    action: `shared a ${item.contentType}`,
                    time: item.dateShared,
                    icon: this.getContentIcon(item.contentType)
                });
            });

            // Sort by time (most recent first)
            return activities
                .sort((a, b) => new Date(b.time) - new Date(a.time))
                .map(activity => ({
                    ...activity,
                    timeAgo: this.getTimeAgo(activity.time)
                }));
        } catch (error) {
            console.error('[FamilyController] generateRecentActivity: Error occurred', error);
            return [];
        }
    }

    getContentIcon(contentType) {
        const icons = {
            milestone: '🌟',
            photo: '📷',
            video: '🎥',
            note: '📝',
            activity: '⚡'
        };
        return icons[contentType] || '📋';
    }

    getTimeAgo(dateString) {
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffInMs = now - date;
            const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
            const diffInDays = Math.floor(diffInHours / 24);
            
            if (diffInHours < 1) {
                return 'Just now';
            } else if (diffInHours < 24) {
                return `${diffInHours} hours ago`;
            } else if (diffInDays === 1) {
                return 'Yesterday';
            } else if (diffInDays < 7) {
                return `${diffInDays} days ago`;
            } else {
                return date.toLocaleDateString();
            }
        } catch (error) {
            return 'Some time ago';
        }
    }
}

export default FamilyController;