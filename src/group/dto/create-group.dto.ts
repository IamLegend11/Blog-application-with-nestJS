import { IsIn, IsString, MinLength } from 'class-validator';

export class CreateGroupDto {
    @IsString()
    @MinLength(3)
    name: string;

    @IsIn(['public', 'private'])
    permissions: string;
}