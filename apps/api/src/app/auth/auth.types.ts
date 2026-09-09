import type { DataLoaders } from '../graphql/data-loader/data-loaders.service';

export interface JwtUser {
  id: string;
  email: string;
  role: string | null;
}

interface AuthRequest extends Request {
  user: JwtUser;
}

export interface GraphQLContext {
  req: AuthRequest;
  loaders: DataLoaders;
}
