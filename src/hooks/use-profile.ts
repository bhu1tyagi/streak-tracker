"use client";

import { useCallback, useEffect, useState } from "react";
import { PROFILE_COOKIE_NAME, PROFILE_STORAGE_KEY } from "@/lib/constants";

export function useProfile() {
  const [profileId, setProfileIdState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(PROFILE_STORAGE_KEY);
    setProfileIdState(stored);
    setIsLoading(false);
  }, []);

  const setProfileId = useCallback((id: string) => {
    localStorage.setItem(PROFILE_STORAGE_KEY, id);
    document.cookie = `${PROFILE_COOKIE_NAME}=${id}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
    setProfileIdState(id);
  }, []);

  const clearProfile = useCallback(() => {
    localStorage.removeItem(PROFILE_STORAGE_KEY);
    document.cookie = `${PROFILE_COOKIE_NAME}=; path=/; max-age=0`;
    setProfileIdState(null);
  }, []);

  return { profileId, setProfileId, clearProfile, isLoading };
}

export function getProfileIdFromCookie(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(new RegExp(`${PROFILE_COOKIE_NAME}=([^;]+)`));
  return match ? match[1] : null;
}
