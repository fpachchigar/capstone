import { connectDB } from '../database/connection.js';
import { FamilyMember } from '../models/index.js';

class FamilyDao {
    async _ensureConnection() {
        await connectDB();
    }

    async getAllFamilyMembers() {
        await this._ensureConnection();
        return await FamilyMember.find({})
            .populate('babyId', 'name')
            .populate('userId', 'name email')
            .populate('invitedBy', 'name email')
            .exec();
    }

    async getFamilyMembersByBabyId(babyId) {
        await this._ensureConnection();
        return await FamilyMember.find({ babyId })
            .populate('babyId', 'name')
            .populate('userId', 'name email')
            .populate('invitedBy', 'name email')
            .exec();
    }

    async getFamilyMembersByUserId(userId) {
        await this._ensureConnection();
        return await FamilyMember.find({ userId })
            .populate('babyId', 'name')
            .populate('userId', 'name email')
            .populate('invitedBy', 'name email')
            .exec();
    }

    async getFamilyMemberById(id) {
        await this._ensureConnection();
        return await FamilyMember.findById(id)
            .populate('babyId', 'name')
            .populate('userId', 'name email')
            .populate('invitedBy', 'name email')
            .exec();
    }

    async createFamilyMember(memberData) {
        await this._ensureConnection();
        const newMember = new FamilyMember({
            babyId: memberData.babyId,
            userId: memberData.userId,
            name: memberData.name,
            email: memberData.email,
            relationship: memberData.relationship,
            role: memberData.role,
            
            // Permissions
            permissions: memberData.permissions || {
                view: true,
                edit: false,
                delete: false,
                invite: false,
                share: true
            },
            
            // Status
            status: memberData.status || 'active',
            inviteStatus: memberData.inviteStatus || 'accepted',
            
            // Activity tracking
            lastActive: memberData.lastActive || new Date(),
            
            avatar: memberData.avatar || null,
            phoneNumber: memberData.phoneNumber || null,
            notes: memberData.notes || '',
            
            invitedBy: memberData.invitedBy,
            dateInvited: memberData.dateInvited || new Date(),
            dateJoined: memberData.dateJoined || new Date()
        });
        
        const savedMember = await newMember.save();
        return await FamilyMember.findById(savedMember._id)
            .populate('babyId', 'name')
            .populate('userId', 'name email')
            .populate('invitedBy', 'name email')
            .exec();
    }

    async updateFamilyMember(id, updatedData) {
        await this._ensureConnection();
        const updatedMember = await FamilyMember.findByIdAndUpdate(
            id,
            updatedData,
            { new: true, runValidators: true }
        )
        .populate('babyId', 'name')
        .populate('userId', 'name email')
        .populate('invitedBy', 'name email')
        .exec();
        
        return updatedMember;
    }

    async deleteFamilyMember(id) {
        await this._ensureConnection();
        const deletedMember = await FamilyMember.findByIdAndDelete(id)
            .populate('babyId', 'name')
            .populate('userId', 'name email')
            .populate('invitedBy', 'name email')
            .exec();
        return deletedMember;
    }

    async updateLastActive(id) {
        await this._ensureConnection();
        return await FamilyMember.findByIdAndUpdate(
            id,
            { lastActive: new Date() },
            { new: true }
        )
        .populate('babyId', 'name')
        .populate('userId', 'name email')
        .populate('invitedBy', 'name email')
        .exec();
    }

    async getFamilyStats(babyId) {
        const members = await this.getFamilyMembersByBabyId(babyId);
        const activeMembers = members.filter(m => m.status === 'active');
        const pendingInvites = members.filter(m => m.inviteStatus === 'pending');
        
        const roles = activeMembers.reduce((acc, member) => {
            acc[member.role] = (acc[member.role] || 0) + 1;
            return acc;
        }, {});

        const relationships = activeMembers.reduce((acc, member) => {
            acc[member.relationship] = (acc[member.relationship] || 0) + 1;
            return acc;
        }, {});
        
        return {
            totalMembers: members.length,
            activeMembers: activeMembers.length,
            pendingInvites: pendingInvites.length,
            roleDistribution: roles,
            relationshipDistribution: relationships
        };
    }

    async getActiveMembers(babyId) {
        await this._ensureConnection();
        return await FamilyMember.findActiveMembers(babyId);
    }

    async getPrimaryCaregiver(babyId) {
        await this._ensureConnection();
        return await FamilyMember.findPrimaryCaregiver(babyId);
    }

    async countMembers(babyId) {
        await this._ensureConnection();
        return await FamilyMember.countMembersByBaby(babyId);
    }
}

// For storing shared content, milestones, photos, etc.
class FamilyContentDao {
    constructor() {
        this.DB_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'family-content-db.json');
    }

    async _readFile() {
        try {
            const data = await readFile(this.DB_FILE, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            if (error.code === 'ENOENT') {
                await this._writeFile([]);
                return [];
            }
            throw error;
        }
    }

    async _writeFile(data) {
        await writeFile(this.DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    }

    async getContentByBabyId(babyId) {
        const content = await this._readFile();
        return content
            .filter(item => item.babyId === babyId)
            .sort((a, b) => new Date(b.dateShared) - new Date(a.dateShared));
    }

    async createContent(contentData) {
        const content = await this._readFile();
        const nextId = content.length ? Math.max(...content.map(c => c.id)) + 1 : 1;
        const now = new Date().toISOString();
        
        const newContent = {
            id: nextId,
            babyId: contentData.babyId,
            sharedBy: contentData.sharedBy, // userId
            contentType: contentData.contentType, // 'milestone', 'photo', 'video', 'note', 'activity'
            
            title: contentData.title,
            description: contentData.description,
            
            // Media fields
            mediaUrl: contentData.mediaUrl,
            thumbnailUrl: contentData.thumbnailUrl,
            
            // Milestone specific
            milestoneType: contentData.milestoneType,
            babyAge: contentData.babyAge,
            
            // Interaction tracking
            reactions: contentData.reactions || [], // array of {userId, type: 'heart', 'laugh', etc}
            comments: contentData.comments || [], // array of {userId, comment, dateCreated}
            
            visibility: contentData.visibility || 'family', // 'family', 'private'
            tags: contentData.tags || [],
            
            dateShared: now,
            dateCreated: now,
            dateUpdated: now
        };
        
        content.push(newContent);
        await this._writeFile(content);
        return newContent;
    }

    async addReaction(contentId, userId, reactionType) {
        const content = await this._readFile();
        const index = content.findIndex(item => item.id === contentId);
        if (index === -1) return null;
        
        const now = new Date().toISOString();
        const existingReaction = content[index].reactions.findIndex(r => r.userId === userId);
        
        if (existingReaction !== -1) {
            // Update existing reaction
            content[index].reactions[existingReaction] = {
                userId,
                type: reactionType,
                dateCreated: now
            };
        } else {
            // Add new reaction
            content[index].reactions.push({
                userId,
                type: reactionType,
                dateCreated: now
            });
        }
        
        content[index].dateUpdated = now;
        await this._writeFile(content);
        return content[index];
    }

    async addComment(contentId, userId, comment) {
        const content = await this._readFile();
        const index = content.findIndex(item => item.id === contentId);
        if (index === -1) return null;
        
        const now = new Date().toISOString();
        const newComment = {
            id: Date.now(), // Simple ID for comments
            userId,
            comment,
            dateCreated: now
        };
        
        content[index].comments.push(newComment);
        content[index].dateUpdated = now;
        
        await this._writeFile(content);
        return content[index];
    }
}

export default FamilyDao;
export { FamilyContentDao };