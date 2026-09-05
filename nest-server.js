import { NestFactory } from "@nestjs/core";
import { Module } from "@nestjs/common";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number.parseInt(process.env.PORT || "4173", 10);
const host = process.env.HOST || "0.0.0.0";

class AppModule {}
Module({})(AppModule);

const bootstrap = async () => {
  const app = await NestFactory.create(AppModule);
  const httpServer = app.getHttpAdapter().getInstance();

  httpServer.use("/samples", express.static(path.join(root, "public", "samples")));
  httpServer.use(express.static(root));
  httpServer.use((request, response, next) => {
    if (request.method !== "GET") {
      next();
      return;
    }
    response.sendFile(path.join(root, "index.html"));
  });

  await app.listen(port, host);
  console.log(`pulsewidth-stuff listening on http://${host}:${port}`);
};

bootstrap().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
