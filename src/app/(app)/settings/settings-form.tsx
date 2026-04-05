"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { User, Target, Droplets, Flame, Cookie } from "lucide-react";
import { toast } from "sonner";

import { updateProfile } from "@/actions/profiles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { AVATAR_EMOJIS, AVATAR_COLORS } from "@/lib/constants";
import type { Profile } from "@/types/database";

interface SettingsFormProps {
  profile: Profile;
}

export function SettingsForm({ profile }: SettingsFormProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const [displayName, setDisplayName] = useState(profile.display_name);
  const [avatarEmoji, setAvatarEmoji] = useState(profile.avatar_emoji);
  const [avatarColor, setAvatarColor] = useState(profile.avatar_color);
  const [waterGoal, setWaterGoal] = useState(profile.daily_water_goal_ml);
  const [calorieGoal, setCalorieGoal] = useState(
    profile.daily_calorie_goal ?? ""
  );
  const [proteinGoal, setProteinGoal] = useState(
    profile.daily_protein_goal_g ?? ""
  );
  const [carbsGoal, setCarbsGoal] = useState(
    profile.daily_carbs_goal_g ?? ""
  );
  const [fatGoal, setFatGoal] = useState(
    profile.daily_fat_goal_g ?? ""
  );

  function handleSave() {
    startTransition(async () => {
      try {
        await updateProfile(profile.id, {
          display_name: displayName,
          avatar_emoji: avatarEmoji,
          avatar_color: avatarColor,
          daily_water_goal_ml: waterGoal,
          daily_calorie_goal: calorieGoal ? Number(calorieGoal) : null,
          daily_protein_goal_g: proteinGoal ? Number(proteinGoal) : null,
          daily_carbs_goal_g: carbsGoal ? Number(carbsGoal) : null,
          daily_fat_goal_g: fatGoal ? Number(fatGoal) : null,
        });
        toast.success("Settings saved successfully");
        router.refresh();
      } catch {
        toast.error("Failed to save settings");
      }
    });
  }

  function handleSwitchProfile() {
    // Clear the profile cookie by navigating to home
    document.cookie =
      "streak-tracker-profile-id=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
    router.push("/");
  }

  return (
    <div className="space-y-6">
      {/* Profile section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="size-5" />
            Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Avatar preview */}
          <div className="flex items-center gap-4">
            <div
              className="flex size-16 items-center justify-center rounded-full text-3xl"
              style={{ backgroundColor: avatarColor }}
            >
              {avatarEmoji}
            </div>
            <div>
              <p className="font-medium">{displayName}</p>
              <p className="text-sm text-muted-foreground">
                Level {profile.level} &middot; {profile.total_xp.toLocaleString()} XP
              </p>
            </div>
          </div>

          <Separator />

          {/* Display name */}
          <div className="space-y-2">
            <Label htmlFor="display-name">Display Name</Label>
            <Input
              id="display-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          {/* Avatar emoji */}
          <div className="space-y-2">
            <Label>Avatar Emoji</Label>
            <div className="flex flex-wrap gap-2">
              {AVATAR_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setAvatarEmoji(emoji)}
                  className={`flex size-10 items-center justify-center rounded-lg text-xl transition-transform hover:scale-110 ${
                    avatarEmoji === emoji
                      ? "bg-primary/10 ring-2 ring-primary"
                      : "bg-muted"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Avatar color */}
          <div className="space-y-2">
            <Label>Avatar Color</Label>
            <div className="flex flex-wrap gap-2">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatarColor(color)}
                  className="size-8 rounded-full border-2 transition-transform hover:scale-110"
                  style={{
                    backgroundColor: color,
                    borderColor: avatarColor === color ? "white" : "transparent",
                    boxShadow:
                      avatarColor === color ? `0 0 0 2px ${color}` : "none",
                  }}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Goals section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="size-5" />
            Daily Goals
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="water-goal" className="flex items-center gap-1.5">
              <Droplets className="size-4 text-blue-500" />
              Water Goal (ml)
            </Label>
            <Input
              id="water-goal"
              type="number"
              min={0}
              value={waterGoal}
              onChange={(e) => setWaterGoal(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="calorie-goal" className="flex items-center gap-1.5">
              <Flame className="size-4 text-orange-500" />
              Calorie Goal (kcal)
            </Label>
            <Input
              id="calorie-goal"
              type="number"
              min={0}
              placeholder="Not set"
              value={calorieGoal}
              onChange={(e) => setCalorieGoal(e.target.value)}
            />
          </div>

          <Separator />
          <p className="text-sm font-medium">Macronutrient Goals</p>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="protein-goal">Protein (g)</Label>
              <Input
                id="protein-goal"
                type="number"
                min={0}
                placeholder="Not set"
                value={proteinGoal}
                onChange={(e) => setProteinGoal(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="carbs-goal">Carbs (g)</Label>
              <Input
                id="carbs-goal"
                type="number"
                min={0}
                placeholder="Not set"
                value={carbsGoal}
                onChange={(e) => setCarbsGoal(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fat-goal">Fat (g)</Label>
              <Input
                id="fat-goal"
                type="number"
                min={0}
                placeholder="Not set"
                value={fatGoal}
                onChange={(e) => setFatGoal(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Theme</p>
              <p className="text-xs text-muted-foreground">
                Toggle between light and dark mode
              </p>
            </div>
            <ThemeToggle />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
        <Button variant="outline" onClick={handleSwitchProfile}>
          Switch Profile
        </Button>
      </div>
    </div>
  );
}
