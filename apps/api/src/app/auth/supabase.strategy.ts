import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { Strategy } from 'passport-custom';
import type { Request } from 'express';
import type { JwtUser } from './auth.types';

@Injectable()
export class SupabaseStrategy extends PassportStrategy(Strategy, 'supabase') {
  private JWKS: ReturnType<typeof createRemoteJWKSet>;

  constructor(private readonly configService: ConfigService) {
    super();

    const supabaseUrl = this.configService.getOrThrow<string>('SUPABASE_URL');

    this.JWKS = createRemoteJWKSet(
      new URL(`${supabaseUrl}/auth/v1/.well-known/jwks.json`),
    );
  }

  async validate(req: Request): Promise<JwtUser> {
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
      throw new UnauthorizedException('Missing Authorization header');
    }

    const [bearer, token] = authHeader.split(' ');
    if (bearer !== 'Bearer' || !token) {
      throw new UnauthorizedException('Invalid Authorization header format');
    }

    try {
      const { payload } = await jwtVerify(token, this.JWKS);

      return { id: payload.sub!, email: payload.email as string };
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
