import {
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Post, PostDocument } from './schemas/post.schema';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { Group, GroupDocument } from '../group/schemas/group.schema';

@Injectable()
export class PostService {
    constructor(
        @InjectModel(Post.name)
        private postModel: Model<PostDocument>,

        @InjectModel(Group.name)
        private groupModel: Model<GroupDocument>,
    ) { }

    private isGroupAdmin(group: GroupDocument, user: any) {
        return (
            user.role === 'super-admin' ||
            group.admins.some(admin => admin.toString() === user.id)
        );
    }
    async create(
        createPostDto: CreatePostDto,
        userId: string,
    ) {
        const group = await this.groupModel.findById(
            createPostDto.group,
        );

        if (!group) {
            throw new NotFoundException('Group not found');
        }

        const isMember = group.members.some(
            member => member.toString() === userId,
        );

        if (
            group.permissions === 'private' &&
            !isMember
        ) {
            throw new ForbiddenException(
                'You are not a member of this group',
            );
        }

        return this.postModel.create({
            ...createPostDto,
            author: userId,
        });
    }

    async findAll() {
        return this.postModel.find().populate('author');
    }

    async findOne(id: string) {
        const post = await this.postModel.findById(id).populate('author');

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        return post;
    }

    async update(
        id: string,
        updatePostDto: UpdatePostDto,
        user: any,
    ) {
        const post = await this.postModel.findById(id);

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        if (
            post.author.toString() !== user.id &&
            user.role !== 'admin'
        ) {
            throw new ForbiddenException('Access denied');
        }

        Object.assign(post, updatePostDto);

        return post.save();
    }

    async delete(id: string, user: any) {
        const post = await this.postModel.findById(id);

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        if (
            post.author.toString() !== user.id &&
            user.role !== 'admin'
        ) {
            throw new ForbiddenException('Access denied');
        }

        await post.deleteOne();

        return {
            message: 'Post deleted successfully',
        };
    }

    async getFeed(user: any) {
        const groups = await this.groupModel.find();

        const allowedGroups = groups.filter(group => {
            if (group.permissions === 'public') {
                return true;
            }

            return group.members.some(
                member => member.toString() === user.id,
            );
        });

        const groupIds = allowedGroups.map(group => group._id);

        return this.postModel
            .find({
                group: {
                    $in: groupIds,
                },
            })
            .populate('author')
            .populate('group')
            .sort({
                createdAt: -1,
            });
    }
}