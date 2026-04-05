"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { mainNavItems } from "@/config/navigation";
import type { Profile } from "@/types/database";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ArrowLeftRight } from "lucide-react";

interface HeaderProps {
  profile: Profile;
}

function getPageTitle(pathname: string): string {
  const item = mainNavItems.find(
    (nav) => pathname === nav.href || pathname.startsWith(nav.href + "/")
  );
  return item?.label ?? "StreakTracker";
}

export function Header({ profile }: HeaderProps) {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);

  return (
    <header className="flex h-14 shrink-0 items-center border-b bg-background px-4 md:px-6">
      {/* Page title */}
      <h1 className="text-lg font-semibold">{pageTitle}</h1>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" className="hidden rounded-full md:inline-flex">
                <Avatar>
                  <AvatarFallback
                    className="text-base"
                    style={{ backgroundColor: profile.avatar_color }}
                  >
                    {profile.avatar_emoji}
                  </AvatarFallback>
                </Avatar>
              </Button>
            }
          />
          <DropdownMenuContent align="end" sideOffset={8}>
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">
                    {profile.display_name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    @{profile.name}
                  </span>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              render={<Link href="/" />}
              className="gap-2"
            >
              <ArrowLeftRight className="size-4" />
              Switch Profile
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
