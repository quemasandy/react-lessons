-- CreateTable
CREATE TABLE "GlobalSetting" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "accessTokensValidAfter" DATETIME,
    "sessionsValidAfter" DATETIME,
    "updatedAt" DATETIME NOT NULL
);
