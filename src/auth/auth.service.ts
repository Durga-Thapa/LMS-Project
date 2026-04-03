import {
  BadRequestException,
  ConflictException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'prisma/prisma.service';
import { UserRegisterDto } from './dto/registerDto';
import { IResponse } from 'src/common/interface/responseInterface';
import { hashPassword } from 'src/common/utils/passwordUtils';
import { UserLoginDto } from './dto/loginDto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(Dto: UserRegisterDto): Promise<IResponse> {
    if (Dto.password !== Dto.confirmPassword) {
      throw new BadRequestException('Password does not match');
    }
    const { name, email, password, role } = Dto;
    try {
      this.logger.log('Trying to register User ');
      const existingUser = await this.prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        throw new ConflictException('Email already registered');
      }

      // hashing password
      const hashedPassword = await hashPassword(password);

      const user = await this.prisma.user.create({
        data: { name, email, password: hashedPassword, role },
      });

      return {
        statusCode: HttpStatus.CREATED,
        message: 'User registered successfully',
        data: { id: user.id.toString(), email: user.email },
      };
    } catch (error) {
      this.logger.error(`Registration Failed | email=${email}`);

      if (error instanceof Error) {
        throw error;
      }
      throw new InternalServerErrorException('Registration Failed');
    }
  }

  //user login
  async login(Dto: UserLoginDto) {
    const { email, password } = Dto;
    try {
      this.logger.log('Trying to login user');
      const user = await this.prisma.user.findUnique({ where: { email } });

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const payload = {
        id: user.id,
        email: user.email,
        role: user.role,
      };

      const accessToken = this.jwtService.sign(payload);

      return {
        message: 'Login SuccessFull',
        access_token: accessToken,
      };
    } catch (error) {
      this.logger.error(` | email:${email}`, error);
      if (error instanceof Error) {
        throw error;
      }
      throw new InternalServerErrorException('Login failed');
    }
  }
}
