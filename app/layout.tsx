import type { Metadata } from "next";
import Link from "next/link";
import { BatteryCharging } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "锂电池行业情报周报",
  description: "自动聚合中国大陆锂电池 / 动力电池 / 储能电池新建项目情报，AI 生成每周简报",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <header className="border-b border-border/70">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-8 px-6">
            <Link href="/" className="flex items-center gap-2.5">
              <BatteryCharging className="size-5 text-primary" strokeWidth={2} />
              <span className="flex flex-col leading-none">
                <span className="text-[15px] font-bold tracking-tight">锂电池行业情报周报</span>
                <span className="section-label mt-1 hidden sm:block">Battery Intelligence Weekly</span>
              </span>
            </Link>
            <nav className="ml-auto flex items-center gap-6 text-sm">
              <Link href="/" className="text-foreground/70 transition-colors duration-200 hover:text-primary">
                情报搜索
              </Link>
              <Link href="/history" className="text-foreground/70 transition-colors duration-200 hover:text-primary">
                历史存档
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">{children}</main>
        <footer className="border-t border-border/70 py-4">
          <p className="mx-auto max-w-7xl px-6 text-xs text-muted-foreground">
            数据来源：Web 搜索聚合 · 简报由 Claude（claude-sonnet-4-6）生成 · 仅供行业研究参考
          </p>
        </footer>
      </body>
    </html>
  );
}
