import { NestFactory } from '@nestjs/core'
import { ValidationPipe } from '@nestjs/common'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
import { AppModule } from './app.module.js'
import { TransformInterceptor } from './common/response.interceptor.js'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  // 允许跨域请求
  app.enableCors({
    origin: true,
    credentials: true,
  })

  // 全局路由前缀 /api
  app.setGlobalPrefix('api')

  // 记录所有进来的 API 请求日志
  app.use((req: any, _res: any, next: any) => {
    console.log(`[NestJS 接收 API 请求] ${req.method} ${req.originalUrl || req.url}`)
    next()
  })

  // 全局参数校验与数据转换管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  )

  // 全局统一返回结构拦截器
  app.useGlobalInterceptors(new TransformInterceptor())

  // Swagger OpenAPI 接口文档
  const config = new DocumentBuilder()
    .setTitle('雅行日本 · 高端包车系统 API')
    .setDescription('包含用户管理、动态菜单树、角色权限 RBAC、业务数据字典及包车调度接口')
    .setVersion('1.0.0')
    .addTag('系统用户管理')
    .addTag('系统菜单与权限树')
    .addTag('系统权限与角色管理')
    .addTag('系统字段与数据字典')
    .build()
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('docs', app, document)

  const port = process.env.PORT || 3000
  await app.listen(port)
  console.log(`\n🚀 [NestJS Backend] 雅行日本服务已启动: http://localhost:${port}/api`)
  console.log(`📑 [Swagger Docs] 接口文档地址: http://localhost:${port}/docs\n`)
}
bootstrap()
