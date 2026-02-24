import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { addHours } from 'date-fns';
import { PasswordReset } from './entities/password-reset.entity';
import { User } from '../users/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class PasswordResetService {
  constructor(
    @InjectRepository(PasswordReset)
    private resetRepo: Repository<PasswordReset>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async createResetToken(email: string): Promise<string> {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) {
      // For security, don't reveal that user doesn't exist
      return 'If that email exists, a reset link has been sent.';
    }

    // Invalidate any previous unused tokens
    await this.resetRepo.update(
      { user: { id: user.id }, used: false },
      { used: true },
    );

    const token = randomBytes(32).toString('hex');
    const expiresAt = addHours(new Date(), 1); // 1 hour expiry

    const reset = this.resetRepo.create({
      token,
      expiresAt,
      user,
    });
    await this.resetRepo.save(reset);

    // Here you would send an email with the reset link
    // For now, just log the token (so you can test)
    console.log(`Reset token for ${email}: ${token}`);

    return 'If that email exists, a reset link has been sent.';
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const reset = await this.resetRepo.findOne({
      where: { token, used: false },
      relations: ['user'],
    });

    if (!reset || reset.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired token');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userRepo.update(reset.user.id, { password: hashedPassword });

    // Mark token as used
    reset.used = true;
    await this.resetRepo.save(reset);
  }
}
