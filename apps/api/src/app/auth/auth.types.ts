export interface JwtUser {
  id: string;
  email: string;
}

interface AuthRequest extends Request {
  user: JwtUser;
}

export interface GraphQLContext {
  req: AuthRequest;
}
