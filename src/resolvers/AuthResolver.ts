import { GraphQLContext } from '../graphql/context';
import { requireAuthenticatedUser } from '../security/authPolicy';
import { AuthResult, AuthService } from '../services/AuthService';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

const authService = new AuthService();

export const AuthResolver = {
  Query: {
    me: async (_: unknown, _args: unknown, context: GraphQLContext) => {
      const user = requireAuthenticatedUser(context.currentUser);
      return await authService.getUser(user.id);
    },
  },
  Mutation: {
    register: async (_: unknown, { input }: { input: RegisterInput }): Promise<AuthResult> => {
      return await authService.register(input.name, input.email, input.password);
    },
    login: async (_: unknown, { input }: { input: LoginInput }): Promise<AuthResult> => {
      return await authService.login(input.email, input.password);
    },
  },
};
