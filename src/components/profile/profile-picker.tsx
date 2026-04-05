"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Plus, Flame, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useProfile } from "@/hooks/use-profile";
import { createProfile } from "@/actions/profiles";
import { levelFromXP } from "@/lib/xp";
import { AVATAR_EMOJIS, AVATAR_COLORS } from "@/lib/constants";
import { staggerContainer, staggerItem } from "@/lib/animations";
import type { Profile } from "@/types/database";

interface ProfilePickerProps {
  profiles: Profile[];
}

export function ProfilePicker({ profiles }: ProfilePickerProps) {
  const router = useRouter();
  const { setProfileId } = useProfile();
  const [isCreating, setIsCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState(AVATAR_EMOJIS[0]);
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[0]);

  const handleSelect = (profile: Profile) => {
    setProfileId(profile.id);
    router.push("/dashboard");
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setIsCreating(true);
    try {
      const profile = await createProfile({
        name: newName,
        display_name: newName,
        avatar_emoji: selectedEmoji,
        avatar_color: selectedColor,
      });
      setProfileId(profile.id);
      router.push("/dashboard");
    } catch {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg"
      >
        <div className="text-center mb-8">
          <Flame className="w-12 h-12 text-brand mx-auto mb-4" />
          <h1 className="text-3xl font-bold tracking-tight">StreakTracker</h1>
          <p className="text-muted-foreground mt-1">Who are you?</p>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid gap-3"
        >
          {profiles.map((profile) => {
            const { level } = levelFromXP(profile.total_xp);
            return (
              <motion.div key={profile.id} variants={staggerItem}>
                <Card
                  className="p-4 cursor-pointer hover:border-primary/40 transition-colors"
                  onClick={() => handleSelect(profile)}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0 border-2"
                      style={{ borderColor: profile.avatar_color }}
                    >
                      {profile.avatar_emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold">{profile.display_name}</p>
                      <p className="text-sm text-muted-foreground">
                        Level {level} &middot; {profile.total_xp.toLocaleString()} XP
                      </p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}

          <motion.div variants={staggerItem}>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger
                className="w-full p-4 cursor-pointer rounded-xl border border-dashed hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center gap-4 justify-center text-muted-foreground">
                  <Plus className="w-5 h-5" />
                  <span>Add someone</span>
                </div>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Profile</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Enter your name"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label>Avatar</Label>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {AVATAR_EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setSelectedEmoji(emoji)}
                          className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-colors ${
                            selectedEmoji === emoji
                              ? "bg-primary/15 ring-2 ring-primary"
                              : "bg-muted hover:bg-muted/80"
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label>Color</Label>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {AVATAR_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          className={`w-8 h-8 rounded-full transition-all ${
                            selectedColor === color ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                  <Button
                    onClick={handleCreate}
                    disabled={!newName.trim() || isCreating}
                    className="w-full"
                  >
                    {isCreating ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : null}
                    Create Profile
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
