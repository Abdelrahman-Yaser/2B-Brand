import { ConfigService } from "@nestjs/config";
import { TypeOrmModuleOptions } from "@nestjs/typeorm";

export const getDatabaseConfig = (configService: ConfigService): TypeOrmModuleOptions => {
  return {
    type: 'postgres',
    host: configService.get<string>('DB_HOST', 'localhost'),
    port: configService.get<number>('DB_PORT', 5432),
    username: configService.get<string>('DB_USERNAME', 'postgres'),
    password: configService.get<string>('DB_PASSWORD', '0000'),
    database: configService.get<string>('DB_DATABASE', '2B'),
    autoLoadEntities: true,
    synchronize: true,
    // SSL only needed for managed cloud databases (e.g. production on Railway/Render).
    // Local Postgres via Docker/Homebrew doesn't support SSL by default.
    ssl: configService.get<string>('NODE_ENV') === 'production'
      ? { rejectUnauthorized: false }
      : false,
  };
};