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

import { PostService } from './post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';

@Controller('posts')
export class PostController {
    constructor(private readonly postService: PostService) { }

    @UseGuards(JwtAuthGuard)
    @Post()
    create(
        @Body() createPostDto: CreatePostDto,
        @GetUser() user: any,
    ) {
        return this.postService.create(createPostDto, user.id);
    }

    @Get()
    findAll() {
        return this.postService.findAll();
    }

    @UseGuards(JwtAuthGuard)
    @Get('feed')
    getFeed(@GetUser() user: any) {
        return this.postService.getFeed(user);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.postService.findOne(id);
    }

    @UseGuards(JwtAuthGuard)
    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() updatePostDto: UpdatePostDto,
        @GetUser() user: any,
    ) {
        return this.postService.update(
            id,
            updatePostDto,
            user,
        );
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    delete(
        @Param('id') id: string,
        @GetUser() user: any,
    ) {
        return this.postService.delete(id, user);
    }

}