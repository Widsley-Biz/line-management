"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { canManageBilling } from "@/lib/roles";
import {
  CalendarClock,
  List,
  LayoutDashboard,
  Network,
  Users,
  CreditCard,
  Upload,
  Settings,
  LogOut,
  History,
  Smartphone,
  Database,
  AlertCircle,
  FileWarning,
  Calculator,
  RefreshCw,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// leaderOnly: true のメニューは admin / leader だけに表示する
const commonItems = [
  { href: "/",         label: "ダッシュボード", icon: LayoutDashboard, leaderOnly: true },
  { href: "/import",   label: "インポート",     icon: Upload, leaderOnly: true },
  { href: "/tenants",  label: "取引先",         icon: Users },
  { href: "/activity", label: "更新履歴",       icon: History },
  { href: "/notifications", label: "お知らせ",   icon: Bell },
  { href: "/settings", label: "設定",           icon: Settings, leaderOnly: true },
];

const ipItems = [
  { href: "/ip/master",     label: "回線マスタ",   icon: Database },
  { href: "/ip/billing",    label: "請求管理",     icon: CreditCard },
  { href: "/ip/sf-pending", label: "SF未送信一覧", icon: AlertCircle, leaderOnly: true },
  { href: "/ip/unmatched",  label: "未照合一覧",   icon: FileWarning, leaderOnly: true },
  { href: "/ip/numbers",    label: "契約番号一覧", icon: Network },
  { href: "/ip/tariffs",    label: "タリフ設定",   icon: Calculator, leaderOnly: true },
];

const mobileItems = [
  { href: "/mobile/master",         label: "回線マスタ",     icon: Database },
  { href: "/mobile/billing",        label: "請求管理",       icon: CreditCard },
  { href: "/mobile/sf-pending",     label: "SF未送信一覧",   icon: AlertCircle, leaderOnly: true },
  { href: "/mobile/unmatched",      label: "未照合一覧",     icon: FileWarning, leaderOnly: true },
  { href: "/mobile/lines",          label: "SB回線一覧",     icon: List },
  { href: "/mobile/devices",        label: "契約端末一覧",   icon: Smartphone },
  { href: "/mobile/device-replacement", label: "端末入替対象", icon: CalendarClock },
  { href: "/mobile/concierge",      label: "コンシェル同期", icon: RefreshCw, leaderOnly: true },
  { href: "/mobile/billing-items",  label: "課金項目マスタ", icon: Settings, leaderOnly: true },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [tab, setTab] = useState<"ip" | "mobile">(
    pathname.startsWith("/mobile") ? "mobile" : "ip"
  );

  const initials = session?.user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "?";

  const isLeader = canManageBilling(session?.user?.role);
  const visibleCommonItems = commonItems.filter((i) => !i.leaderOnly || isLeader);
  const tabItems = (tab === "ip" ? ipItems : mobileItems).filter(
    (i) => !i.leaderOnly || isLeader
  );

  return (
    <aside className="flex flex-col w-56 min-h-screen bg-gray-900 text-gray-100">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="LineHub" width={32} height={32} className="shrink-0" />
          <div className="leading-tight">
            <p className="text-base font-bold tracking-tight text-white">LineHub</p>
            <p className="text-[10px] text-gray-400">IP・携帯回線 統合管理</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {/* 共通メニュー */}
          {visibleCommonItems.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  active
                    ? "bg-gray-700 text-white"
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </Link>
            );
          })}

          {/* タブ切り替え */}
          <div className="pt-3 mt-2 border-t border-gray-700">
            <div className="flex mb-2 bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => setTab("ip")}
                className={cn(
                  "flex-1 py-1.5 text-[11px] font-medium rounded-md transition-colors",
                  tab === "ip"
                    ? "bg-gray-600 text-white"
                    : "text-gray-400 hover:text-white"
                )}
              >
                IP回線
              </button>
              <button
                onClick={() => setTab("mobile")}
                className={cn(
                  "flex-1 py-1.5 text-[11px] font-medium rounded-md transition-colors",
                  tab === "mobile"
                    ? "bg-gray-600 text-white"
                    : "text-gray-400 hover:text-white"
                )}
              >
                携帯回線
              </button>
            </div>

            {/* タブ別メニュー */}
            {tabItems.map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    active
                      ? "bg-gray-700 text-white"
                      : "text-gray-400 hover:bg-gray-800 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </Link>
              );
            })}
          </div>
      </nav>

      {/* User footer */}
      <div className="px-3 py-4 border-t border-gray-700">
        <div className="flex items-center gap-3 px-2 mb-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-gray-600 text-white text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {session?.user?.name}
            </p>
            <p className="text-xs text-gray-400 truncate">
              {session?.user?.role}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-gray-400 hover:text-white hover:bg-gray-800"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4 mr-2" />
          ログアウト
        </Button>
      </div>
    </aside>
  );
}
