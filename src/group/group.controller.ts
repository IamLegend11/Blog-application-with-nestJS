import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';

import { GroupService } from './group.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';

@Controller('groups')
export class GroupController {
    constructor(private readonly groupService: GroupService) { }

    @UseGuards(JwtAuthGuard)
    @Post()
    create(
        @Body() createGroupDto: CreateGroupDto,
        @GetUser() user: any,
    ) {
        return this.groupService.create(createGroupDto, user.id);
    }

    @Get()
    findAll() {
        return this.groupService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.groupService.findOne(id);
    }

    @UseGuards(JwtAuthGuard)
    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() updateGroupDto: UpdateGroupDto,
        @GetUser() user: any,
    ) {
        return this.groupService.update(
            id,
            updateGroupDto,
            user,
        );
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    delete(
        @Param('id') id: string,
        @GetUser() user: any,
    ) {
        return this.groupService.delete(id, user);
    }

    @UseGuards(JwtAuthGuard)
    @Post(':groupId/member/:userId')
    addMember(
        @Param('groupId') groupId: string,
        @Param('userId') userId: string,
        @GetUser() user: any,
    ) {
        return this.groupService.addMember(
            groupId,
            userId,
            user,
        );
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':groupId/member/:userId')
    removeMember(
        @Param('groupId') groupId: string,
        @Param('userId') userId: string,
        @GetUser() user: any,
    ) {
        return this.groupService.removeMember(
            groupId,
            userId,
            user,
        );
    }

    @UseGuards(JwtAuthGuard)
    @Post(':groupId/admin/:userId')
    addAdmin(
        @Param('groupId') groupId: string,
        @Param('userId') userId: string,
        @GetUser() user: any,
    ) {
        return this.groupService.addAdmin(
            groupId,
            userId,
            user,
        );
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':groupId/admin/:userId')
    removeAdmin(
        @Param('groupId') groupId: string,
        @Param('userId') userId: string,
        @GetUser() user: any,
    ) {
        return this.groupService.removeAdmin(
            groupId,
            userId,
            user,
        );
    }
}