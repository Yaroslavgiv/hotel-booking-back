import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { AppDataSource } from './database/dataSource';
import { typeDefs } from './schema/typeDefs';
import { resolvers } from './resolvers';
import { formatError } from './utils/errors';
import { logger } from './utils/logger';
import { seed } from './database/seed';
import { createGraphQLContext, GraphQLContext } from './graphql/context';
import { createHealthRouter } from './http/health';
import { createApiSecurityConfig } from './config/security';
import { createOperationLimitRule } from './graphql/operationLimits';
import { requestContextMiddleware, RequestWithId } from './http/requestContext';
import { createCorsOptions, createGraphQLRateLimiter } from './http/security';

const PORT = process.env.PORT || 4001;

async function startServer() {
  try {
    // Инициализация базы данных
    await AppDataSource.initialize();
    logger.info('База данных подключена');

    const shouldSeed = process.env.SEED_ON_START === 'true' || process.env.NODE_ENV !== 'production';
    if (shouldSeed) {
      await seed();
      logger.info('Начальные данные проверены');
    }

    // Создание Express приложения
    const app = express();
    const securityConfig = createApiSecurityConfig();
    app.disable('x-powered-by');
    app.set('trust proxy', 1);
    app.use(requestContextMiddleware);
    app.use(createHealthRouter(AppDataSource));

    // Создание Apollo Server
    const server = new ApolloServer<GraphQLContext>({
      typeDefs,
      resolvers,
      formatError,
      validationRules: [
        createOperationLimitRule({
          maxDepth: securityConfig.graphQLMaxDepth,
          maxFields: securityConfig.graphQLMaxFields,
        }),
      ],
    });

    await server.start();

    app.use(
      '/graphql',
      cors(createCorsOptions(securityConfig.allowedOrigins)),
      createGraphQLRateLimiter(securityConfig),
      express.json(),
      expressMiddleware<GraphQLContext>(server, {
        context: async ({ req }) =>
          createGraphQLContext(
            (req as RequestWithId).requestId ?? 'unknown',
            req.header('authorization')
          ),
      })
    );

    // Запуск сервера
    app.listen(PORT, () => {
      logger.info(`🚀 Сервер запущен на http://localhost:${PORT}/graphql`);
    });
  } catch (error) {
    logger.error('Ошибка при запуске сервера', error);
    process.exit(1);
  }
}

startServer();
