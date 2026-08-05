import { IsString, MinLength, IsMongoId} from 'class-validator';

export class CreatePostDto {
    @IsString()
    @MinLength(3)
    title!: string;

    @IsString()
    @MinLength(5)
    content!: string;

    @IsMongoId()
    group!: string;
}
