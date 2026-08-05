import {
    BadRequestException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { User, UserDocument } from '../user/schemas/user.schema';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(User.name)
        private userModel: Model<UserDocument>,
        private jwtService: JwtService,
    ) { }

    async register(registerDto: RegisterDto) {
        const userExists = await this.userModel.findOne({
            email: registerDto.email,
        });

        if (userExists) {
            throw new BadRequestException('Email already exists');
        }

        const hashedPassword = await bcrypt.hash(registerDto.password, 10);

        const user = await this.userModel.create({
            ...registerDto,
            password: hashedPassword,
        });

        return {
            message: 'User created successfully',
            user,
        };
    }

    async login(loginDto: LoginDto) {
        const user = await this.userModel.findOne({
            email: loginDto.email,
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const matched = await bcrypt.compare(
            loginDto.password,
            user.password,
        );

        if (!matched) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const accessToken = this.jwtService.sign({
            id: user._id,
            email: user.email,
            role: user.role,
        });

        return {
            accessToken,
        };
    }
}