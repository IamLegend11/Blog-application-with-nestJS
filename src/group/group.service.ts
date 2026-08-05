import {
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Group, GroupDocument } from './schemas/group.schema';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';

@Injectable()
export class GroupService {
    constructor(
        @InjectModel(Group.name)
        private groupModel: Model<GroupDocument>,
    ) { }

    private isGroupAdmin(group: GroupDocument, user: any) {
        return (
            user.role === 'super-admin' ||
            group.admins.some(admin => admin.toString() === user.id)
        );
    }
    async create(createGroupDto: CreateGroupDto, userId: string) {
        return this.groupModel.create({
            ...createGroupDto,
            admins: [userId],
            members: [userId],
        });
    }

    async findAll() {
        return this.groupModel
            .find()
            .populate('admins')
            .populate('members');
    }

    async findOne(id: string) {
        const group = await this.groupModel
            .findById(id)
            .populate('admins')
            .populate('members');

        if (!group) {
            throw new NotFoundException('Group not found');
        }

        return group;
    }

    async update(
        id: string,
        updateGroupDto: UpdateGroupDto,
        user: any,
    ) {
        const group = await this.groupModel.findById(id);

        if (!group) {
            throw new NotFoundException('Group not found');
        }

        if (!this.isGroupAdmin(group, user)) {
            throw new ForbiddenException('Access denied');
        }

        Object.assign(group, updateGroupDto);

        return group.save();
    }

    async delete(id: string, user: any) {
        const group = await this.groupModel.findById(id);

        if (!group) {
            throw new NotFoundException('Group not found');
        }

        if (!this.isGroupAdmin(group, user)) {
            throw new ForbiddenException('Access denied');
        }

        await group.deleteOne();

        return {
            message: 'Group deleted',
        };
    }

    async addMember(
        groupId: string,
        userId: string,
        user: any,
    ) {
        const group = await this.groupModel.findById(groupId);

        if (!group) {
            throw new NotFoundException('Group not found');
        }

        if (!this.isGroupAdmin(group, user)) {
            throw new ForbiddenException('Access denied');
        }

        if (!group.members.some(member => member.toString() === userId)) {
            group.members.push(userId as any);
        }

        return group.save();
    }

    async removeMember(
        groupId: string,
        userId: string,
        user: any,
    ) {
        const group = await this.groupModel.findById(groupId);

        if (!group) {
            throw new NotFoundException('Group not found');
        }

        if (!this.isGroupAdmin(group, user)) {
            throw new ForbiddenException('Access denied');
        }

        group.members = group.members.filter(
            member => member.toString() !== userId,
        );

        return group.save();
    }

    async addAdmin(
        groupId: string,
        userId: string,
        user: any,
    ) {
        const group = await this.groupModel.findById(groupId);

        if (!group) {
            throw new NotFoundException('Group not found');
        }

        if (!this.isGroupAdmin(group, user)) {
            throw new ForbiddenException('Access denied');
        }

        if (!group.admins.some(admin => admin.toString() === userId)) {
            group.admins.push(userId as any);
        }

        if (!group.members.some(member => member.toString() === userId)) {
            group.members.push(userId as any);
        }

        return group.save();
    }

    async removeAdmin(
        groupId: string,
        userId: string,
        user: any,
    ) {
        const group = await this.groupModel.findById(groupId);

        if (!group) {
            throw new NotFoundException('Group not found');
        }

        if (!this.isGroupAdmin(group, user)) {
            throw new ForbiddenException('Access denied');
        }

        group.admins = group.admins.filter(
            admin => admin.toString() !== userId,
        );

        return group.save();
    }
}